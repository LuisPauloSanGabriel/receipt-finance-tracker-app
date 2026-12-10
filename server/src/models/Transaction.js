const mongoose = require('mongoose');
const { EXPENSE_CATEGORIES, INCOME_CATEGORIES } = require('../constants/categories');
const { SUPPORTED_CURRENCIES, DEFAULT_CURRENCY } = require('../constants/currencies');

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Account reference is required'],
      index: true,
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Transaction type must be income or expense'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      validate: {
        validator: function (val) {
          if (this.type === 'expense') {
            return EXPENSE_CATEGORIES.includes(val);
          }
          if (this.type === 'income') {
            return INCOME_CATEGORIES.includes(val);
          }
          return false;
        },
        message: (props) => `${props.value} is not a valid category for this transaction type`,
      },
    },
    categoryDetails: {
      type: String,
      trim: true,
      maxlength: [100, 'Category details cannot exceed 100 characters'],
      default: '',
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than zero'],
    },
    currency: {
      type: String,
      enum: SUPPORTED_CURRENCIES,
      default: DEFAULT_CURRENCY,
    },
    exchangeRateToBase: {
      type: Number,
      default: 1.0,
    },
    amountInBase: {
      type: Number,
      required: true,
      default: function () {
        return this.amount * this.exchangeRateToBase;
      },
    },
    transactionDate: {
      type: Date,
      required: [true, 'Transaction date is required'],
      default: Date.now,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [255, 'Description cannot exceed 255 characters'],
      default: '',
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly', 'none'],
      default: 'none',
    },
    nextOccurrence: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for analytics and history listing
transactionSchema.index({ user: 1, transactionDate: -1 });
transactionSchema.index({ user: 1, category: 1, transactionDate: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
module.exports = Transaction;