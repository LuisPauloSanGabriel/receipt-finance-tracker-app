const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const { processDueRecurringTransactions } = require('../services/recurringService');
const { successResponse } = require('../utils/apiResponse');

/**
 * @desc    Get aggregated financial overview & chart datasets for dashboard
 * @route   GET /api/dashboard/summary
 * @access  Private
 */
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Ensure any overdue recurring entries are generated before aggregating
    await processDueRecurringTransactions(userId);

    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // 1. Account Balances (Total vs Spendable)
    const accounts = await Account.find({ user: userId });
    let totalBalance = 0;
    let availableSpendableBalance = 0;

    accounts.forEach((acc) => {
      totalBalance += acc.balance;
      if (acc.includeInAvailableBalance) {
        availableSpendableBalance += acc.balance;
      }
    });

    // 2. Current Month Income & Expense Totals
    const monthlyTotals = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          transactionDate: { $gte: currentMonthStart, $lte: currentMonthEnd },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amountInBase' },
        },
      },
    ]);

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    monthlyTotals.forEach((entry) => {
      if (entry._id === 'income') monthlyIncome = entry.total;
      if (entry._id === 'expense') monthlyExpenses = entry.total;
    });

    const netMonthlySavings = monthlyIncome - monthlyExpenses;

    // 3. Expense Breakdown by Category (Current Month - for Doughnut Chart)
    const categoryBreakdown = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          transactionDate: { $gte: currentMonthStart, $lte: currentMonthEnd },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amountInBase' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // 4. 6-Month Cashflow Trend (Income vs Expenses - for Bar Chart)
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const cashflowRaw = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          transactionDate: { $gte: sixMonthsAgo, $lte: currentMonthEnd },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$transactionDate' },
            month: { $month: '$transactionDate' },
            type: '$type',
          },
          total: { $sum: '$amountInBase' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Build contiguous 6-month array so months with 0 transactions still render cleanly
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const cashflowTrend = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;

      const incomeMatch = cashflowRaw.find(
        (item) => item._id.year === y && item._id.month === m && item._id.type === 'income'
      );
      const expenseMatch = cashflowRaw.find(
        (item) => item._id.year === y && item._id.month === m && item._id.type === 'expense'
      );

      cashflowTrend.push({
        label: `${monthNames[m - 1]} ${y}`,
        year: y,
        month: m,
        income: incomeMatch ? incomeMatch.total : 0,
        expense: expenseMatch ? expenseMatch.total : 0,
      });
    }

    // 5. Recent 5 Transactions
    const recentTransactions = await Transaction.find({ user: userId })
      .populate('account', 'name color currency')
      .sort({ transactionDate: -1, createdAt: -1 })
      .limit(5);

    return successResponse(res, 200, 'Dashboard summary retrieved successfully', {
      kpis: {
        availableSpendableBalance,
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        netMonthlySavings,
        baseCurrency: req.user.baseCurrency || 'PHP',
      },
      categoryBreakdown: categoryBreakdown.map((c) => ({
        category: c._id,
        total: c.total,
      })),
      cashflowTrend,
      recentTransactions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
};