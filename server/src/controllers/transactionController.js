const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { EXPENSE_CATEGORIES, INCOME_CATEGORIES } = require('../constants/categories');
const {
  calculateNextOccurrence,
  processDueRecurringTransactions,
} = require('../services/recurringService');
const { invalidateUserFinancialCache } = require('../services/cacheService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const buildDateRangeFilter = (period) => {
  const now = new Date();

  switch (period) {
    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return { $gte: start, $lte: end };
    }
    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return { $gte: start, $lte: end };
    }
    case 'ytd': {
      const start = new Date(now.getFullYear(), 0, 1);
      return { $gte: start, $lte: now };
    }
    case 'all':
    default:
      return null;
  }
};

const createTransaction = async (req, res, next) => {
  try {
    const {
      account: accountId,
      type,
      category,
      categoryDetails,
      amount,
      currency,
      exchangeRateToBase,
      transactionDate,
      description,
      isRecurring,
      recurringFrequency,
    } = req.body;

    if (!accountId || !type || !category || !amount) {
      return errorResponse(res, 400, 'Please provide account, type, category, and amount.');
    }

    const numericAmount = Number(amount);
    if (numericAmount <= 0) {
      return errorResponse(res, 400, 'Amount must be greater than zero.');
    }

    const account = await Account.findOne({ _id: accountId, user: req.user._id });
    if (!account) {
      return errorResponse(res, 404, 'Selected account not found.');
    }

    const rate = exchangeRateToBase ? Number(exchangeRateToBase) : 1.0;
    const txDate = transactionDate ? new Date(transactionDate) : new Date();

    let nextOccurrence = null;
    const recurringFlag = Boolean(isRecurring);
    const frequency = recurringFlag ? recurringFrequency || 'monthly' : 'none';

    if (recurringFlag && frequency !== 'none') {
      nextOccurrence = calculateNextOccurrence(txDate, frequency);
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      account: account._id,
      type,
      category,
      categoryDetails: categoryDetails || '',
      amount: numericAmount,
      currency: currency || account.currency || req.user.baseCurrency || 'PHP',
      exchangeRateToBase: rate,
      amountInBase: numericAmount * rate,
      transactionDate: txDate,
      description: description || '',
      isRecurring: recurringFlag,
      recurringFrequency: frequency,
      nextOccurrence,
    });

    const balanceChange = type === 'income' ? numericAmount : -numericAmount;
    account.balance += balanceChange;
    await account.save();

    await invalidateUserFinancialCache(req.user._id);

    const populatedTransaction = await transaction.populate('account', 'name accountType color currency');

    return successResponse(res, 201, 'Transaction recorded successfully', populatedTransaction, {
      updatedAccountBalance: account.balance,
    });
  } catch (error) {
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    await processDueRecurringTransactions(req.user._id);

    const { period = 'all', type, category, account } = req.query;

    const query = { user: req.user._id };

    const dateFilter = buildDateRangeFilter(period);
    if (dateFilter) {
      query.transactionDate = dateFilter;
    }

    if (type && ['income', 'expense'].includes(type)) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    if (account) {
      query.account = account;
    }

    const transactions = await Transaction.find(query)
      .populate('account', 'name accountType color currency')
      .sort({ transactionDate: -1, createdAt: -1 });

    return successResponse(res, 200, 'Transactions retrieved successfully', transactions, {
      count: transactions.length,
      filterApplied: period,
    });
  } catch (error) {
    next(error);
  }
};

const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('account', 'name accountType color currency');

    if (!transaction) {
      return errorResponse(res, 404, 'Transaction not found.');
    }

    return successResponse(res, 200, 'Transaction retrieved successfully', transaction);
  } catch (error) {
    next(error);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const existingTx = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!existingTx) {
      return errorResponse(res, 404, 'Transaction not found.');
    }

    const oldAccount = await Account.findOne({
      _id: existingTx.account,
      user: req.user._id,
    });

    const targetAccountId = req.body.account || existingTx.account;
    const targetAccount =
      String(targetAccountId) === String(existingTx.account)
        ? oldAccount
        : await Account.findOne({ _id: targetAccountId, user: req.user._id });

    if (!targetAccount) {
      return errorResponse(res, 404, 'Target account not found.');
    }

    if (oldAccount) {
      const rollbackDelta =
        existingTx.type === 'income' ? -existingTx.amount : existingTx.amount;
      oldAccount.balance += rollbackDelta;
      await oldAccount.save();
    }

    const newType = req.body.type || existingTx.type;
    const newAmount = req.body.amount !== undefined ? Number(req.body.amount) : existingTx.amount;
    const newRate =
      req.body.exchangeRateToBase !== undefined
        ? Number(req.body.exchangeRateToBase)
        : existingTx.exchangeRateToBase;

    existingTx.account = targetAccount._id;
    existingTx.type = newType;
    if (req.body.category !== undefined) existingTx.category = req.body.category;
    if (req.body.categoryDetails !== undefined) existingTx.categoryDetails = req.body.categoryDetails;
    existingTx.amount = newAmount;
    if (req.body.currency !== undefined) existingTx.currency = req.body.currency;
    existingTx.exchangeRateToBase = newRate;
    existingTx.amountInBase = newAmount * newRate;
    if (req.body.transactionDate !== undefined) {
      existingTx.transactionDate = new Date(req.body.transactionDate);
    }
    if (req.body.description !== undefined) existingTx.description = req.body.description;

    if (req.body.isRecurring !== undefined) {
      existingTx.isRecurring = Boolean(req.body.isRecurring);
      existingTx.recurringFrequency = existingTx.isRecurring
        ? req.body.recurringFrequency || existingTx.recurringFrequency || 'monthly'
        : 'none';
      existingTx.nextOccurrence = existingTx.isRecurring
        ? calculateNextOccurrence(existingTx.transactionDate, existingTx.recurringFrequency)
        : null;
    }

    await existingTx.save();

    const freshTargetAccount = await Account.findById(targetAccount._id);
    const applyDelta = newType === 'income' ? newAmount : -newAmount;
    freshTargetAccount.balance += applyDelta;
    await freshTargetAccount.save();

    await invalidateUserFinancialCache(req.user._id);

    const populatedTx = await existingTx.populate('account', 'name accountType color currency');

    return successResponse(res, 200, 'Transaction updated and account balance synchronized', populatedTx, {
      updatedAccountBalance: freshTargetAccount.balance,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return errorResponse(res, 404, 'Transaction not found.');
    }

    const account = await Account.findOne({
      _id: transaction.account,
      user: req.user._id,
    });

    let updatedBalance = null;
    if (account) {
      const rollbackDelta =
        transaction.type === 'income' ? -transaction.amount : transaction.amount;
      account.balance += rollbackDelta;
      await account.save();
      updatedBalance = account.balance;
    }

    await transaction.deleteOne();

    await invalidateUserFinancialCache(req.user._id);

    return successResponse(res, 200, 'Transaction deleted and account balance rolled back', null, {
      updatedAccountBalance: updatedBalance,
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = (req, res) => {
  return successResponse(res, 200, 'Categories retrieved successfully', {
    expense: EXPENSE_CATEGORIES,
    income: INCOME_CATEGORIES,
  });
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getCategories,
};