const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * @desc    Create or update a monthly category budget
 * @route   POST /api/budgets
 * @access  Private
 */
const upsertBudget = async (req, res, next) => {
  try {
    const { category, monthlyLimit, month, year } = req.body;

    if (!category || !monthlyLimit) {
      return errorResponse(res, 400, 'Category and monthlyLimit are required.');
    }

    const now = new Date();
    const targetMonth = month ? Number(month) : now.getMonth() + 1;
    const targetYear = year ? Number(year) : now.getFullYear();

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user._id,
        category,
        month: targetMonth,
        year: targetYear,
      },
      {
        monthlyLimit: Number(monthlyLimit),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return successResponse(res, 201, 'Monthly budget saved successfully', budget);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all budgets for a given month/year enriched with actual spent amounts
 * @route   GET /api/budgets?month=11&year=2026
 * @access  Private
 */
const getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const targetMonth = req.query.month ? Number(req.query.month) : now.getMonth() + 1;
    const targetYear = req.query.year ? Number(req.query.year) : now.getFullYear();

    const budgets = await Budget.find({
      user: req.user._id,
      month: targetMonth,
      year: targetYear,
    }).sort({ category: 1 });

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    const spendingAggregation = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          transactionDate: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$category',
          totalSpent: { $sum: '$amountInBase' },
        },
      },
    ]);

    const spentByCategory = {};
    spendingAggregation.forEach((item) => {
      spentByCategory[item._id] = item.totalSpent;
    });

    const enrichedBudgets = budgets.map((budget) => {
      const spent = spentByCategory[budget.category] || 0;
      const remaining = Math.max(0, budget.monthlyLimit - spent);
      const percentageUsed = Math.round((spent / budget.monthlyLimit) * 100);

      let status = 'safe';
      if (percentageUsed >= 100) {
        status = 'exceeded';
      } else if (percentageUsed >= 80) {
        status = 'warning';
      }

      return {
        _id: budget._id,
        category: budget.category,
        monthlyLimit: budget.monthlyLimit,
        month: budget.month,
        year: budget.year,
        spent,
        remaining,
        percentageUsed,
        status,
      };
    });

    return successResponse(res, 200, 'Budgets retrieved successfully', enrichedBudgets, {
      month: targetMonth,
      year: targetYear,
      count: enrichedBudgets.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single budget by ID with live spending calculation
 * @route   GET /api/budgets/:id
 * @access  Private
 */
const getBudgetById = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return errorResponse(res, 404, 'Budget not found.');
    }

    const startDate = new Date(budget.year, budget.month - 1, 1);
    const endDate = new Date(budget.year, budget.month, 0, 23, 59, 59, 999);

    const spendingResult = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          category: budget.category,
          transactionDate: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$amountInBase' },
        },
      },
    ]);

    const spent = spendingResult.length > 0 ? spendingResult[0].totalSpent : 0;
    const remaining = Math.max(0, budget.monthlyLimit - spent);
    const percentageUsed = Math.round((spent / budget.monthlyLimit) * 100);

    let status = 'safe';
    if (percentageUsed >= 100) {
      status = 'exceeded';
    } else if (percentageUsed >= 80) {
      status = 'warning';
    }

    return successResponse(res, 200, 'Budget retrieved successfully', {
      _id: budget._id,
      category: budget.category,
      monthlyLimit: budget.monthlyLimit,
      month: budget.month,
      year: budget.year,
      spent,
      remaining,
      percentageUsed,
      status,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a budget
 * @route   DELETE /api/budgets/:id
 * @access  Private
 */
const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return errorResponse(res, 404, 'Budget not found.');
    }

    await budget.deleteOne();

    return successResponse(res, 200, 'Budget deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upsertBudget,
  getBudgets,
  getBudgetById,
  deleteBudget,
};