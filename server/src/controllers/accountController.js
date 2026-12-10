const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const { invalidateUserFinancialCache } = require('../services/cacheService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const createAccount = async (req, res, next) => {
  try {
    const { name, accountType, currency, balance, includeInAvailableBalance, color } = req.body;

    if (!name) {
      return errorResponse(res, 400, 'Account name is required.');
    }

    const account = await Account.create({
      user: req.user._id,
      name,
      accountType,
      currency: currency || req.user.baseCurrency || 'PHP',
      balance: balance !== undefined ? Number(balance) : 0,
      includeInAvailableBalance:
        includeInAvailableBalance !== undefined ? includeInAvailableBalance : true,
      color,
    });

    await invalidateUserFinancialCache(req.user._id);

    return successResponse(res, 201, 'Account created successfully', account);
  } catch (error) {
    next(error);
  }
};

const getAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find({ user: req.user._id }).sort({ createdAt: 1 });

    let totalBalance = 0;
    let availableSpendableBalance = 0;

    accounts.forEach((acc) => {
      totalBalance += acc.balance;
      if (acc.includeInAvailableBalance) {
        availableSpendableBalance += acc.balance;
      }
    });

    return successResponse(
      res,
      200,
      'Accounts retrieved successfully',
      accounts,
      {
        totalBalance,
        availableSpendableBalance,
        count: accounts.length,
      }
    );
  } catch (error) {
    next(error);
  }
};

const getAccountById = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!account) {
      return errorResponse(res, 404, 'Account not found.');
    }

    return successResponse(res, 200, 'Account retrieved successfully', account);
  } catch (error) {
    next(error);
  }
};

const updateAccount = async (req, res, next) => {
  try {
    const { name, accountType, currency, balance, includeInAvailableBalance, color } = req.body;

    const account = await Account.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!account) {
      return errorResponse(res, 404, 'Account not found.');
    }

    if (name !== undefined) account.name = name;
    if (accountType !== undefined) account.accountType = accountType;
    if (currency !== undefined) account.currency = currency;
    if (balance !== undefined) account.balance = Number(balance);
    if (includeInAvailableBalance !== undefined) {
      account.includeInAvailableBalance = includeInAvailableBalance;
    }
    if (color !== undefined) account.color = color;

    const updatedAccount = await account.save();

    await invalidateUserFinancialCache(req.user._id);

    return successResponse(res, 200, 'Account updated successfully', updatedAccount);
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!account) {
      return errorResponse(res, 404, 'Account not found.');
    }

    const linkedTransactionsCount = await Transaction.countDocuments({
      account: account._id,
      user: req.user._id,
    });

    if (linkedTransactionsCount > 0) {
      return errorResponse(
        res,
        400,
        `Cannot delete account because it has ${linkedTransactionsCount} linked transaction(s). Delete those transactions first.`
      );
    }

    await account.deleteOne();

    await invalidateUserFinancialCache(req.user._id);

    return successResponse(res, 200, 'Account deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAccount,
  getAccounts,
  getAccountById,
  updateAccount,
  deleteAccount,
};