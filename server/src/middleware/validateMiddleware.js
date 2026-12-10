const mongoose = require('mongoose');
const { errorResponse } = require('../utils/apiResponse');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates that :id route parameter is a valid 24-character MongoDB ObjectId
 */
const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, `Invalid resource identifier format for "${paramName}".`);
  }
  next();
};

const validateRegister = (req, res, next) => {
  const { firstName, email, password } = req.body;

  if (!firstName || typeof firstName !== 'string' || !firstName.trim()) {
    return errorResponse(res, 400, 'First name is required.');
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, 400, 'Please provide a valid email address.');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return errorResponse(res, 400, 'Password must be at least 6 characters long.');
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, 400, 'Please provide a valid email address.');
  }
  if (!password || typeof password !== 'string') {
    return errorResponse(res, 400, 'Password is required.');
  }
  next();
};

const validateAccountPayload = (req, res, next) => {
  const { name, balance } = req.body;

  if (req.method === 'POST' && (!name || typeof name !== 'string' || !name.trim())) {
    return errorResponse(res, 400, 'Account name is required.');
  }
  if (balance !== undefined && Number.isNaN(Number(balance))) {
    return errorResponse(res, 400, 'Account balance must be a valid number.');
  }
  next();
};

const validateTransactionPayload = (req, res, next) => {
  const { account, type, category, categoryDetails, amount } = req.body;

  if (req.method === 'POST') {
    if (!account || !mongoose.Types.ObjectId.isValid(account)) {
      return errorResponse(res, 400, 'A valid account ID is required.');
    }
    if (!type || !['income', 'expense'].includes(type)) {
      return errorResponse(res, 400, 'Transaction type must be either "income" or "expense".');
    }
    if (!category || typeof category !== 'string' || !category.trim()) {
      return errorResponse(res, 400, 'Category is required.');
    }
  }

  if (category === 'Others' && (!categoryDetails || !String(categoryDetails).trim())) {
    return errorResponse(res, 400, 'Please specify details when selecting the "Others" category.');
  }

  if (amount !== undefined) {
    const num = Number(amount);
    if (Number.isNaN(num) || num <= 0) {
      return errorResponse(res, 400, 'Transaction amount must be a positive number greater than zero.');
    }
  }

  next();
};

const validateBudgetPayload = (req, res, next) => {
  const { category, monthlyLimit, month, year } = req.body;

  if (!category || typeof category !== 'string' || !category.trim()) {
    return errorResponse(res, 400, 'Expense category is required.');
  }
  const limitNum = Number(monthlyLimit);
  if (Number.isNaN(limitNum) || limitNum < 1) {
    return errorResponse(res, 400, 'Monthly limit must be at least 1.');
  }
  if (month !== undefined && (Number(month) < 1 || Number(month) > 12)) {
    return errorResponse(res, 400, 'Month must be between 1 and 12.');
  }
  if (year !== undefined && (Number(year) < 2020 || Number(year) > 2100)) {
    return errorResponse(res, 400, 'Year must be between 2020 and 2100.');
  }
  next();
};

const validateGoalPayload = (req, res, next) => {
  const { title, targetAmount, currentAmount } = req.body;

  if (req.method === 'POST' && (!title || typeof title !== 'string' || !title.trim())) {
    return errorResponse(res, 400, 'Goal title is required.');
  }
  if (targetAmount !== undefined && (Number.isNaN(Number(targetAmount)) || Number(targetAmount) < 1)) {
    return errorResponse(res, 400, 'Target amount must be at least 1.');
  }
  if (currentAmount !== undefined && (Number.isNaN(Number(currentAmount)) || Number(currentAmount) < 0)) {
    return errorResponse(res, 400, 'Current saved amount cannot be negative.');
  }
  next();
};

module.exports = {
  validateObjectId,
  validateRegister,
  validateLogin,
  validateAccountPayload,
  validateTransactionPayload,
  validateBudgetPayload,
  validateGoalPayload,
};