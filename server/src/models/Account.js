const mongoose = require('mongoose');
const { SUPPORTED_CURRENCIES, DEFAULT_CURRENCY } = require('../constants/currencies');

const accountSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Account name is required (e.g., Cash Wallet, Bank Account)'],
      trim: true,
      maxlength: [50, 'Account name cannot exceed 50 characters'],
    },
    accountType: {
      type: String,
      enum: ['Cash', 'Bank Account', 'Savings', 'Digital Wallet', 'Credit Card', 'Other'],
      default: 'Cash',
    },
    currency: {
      type: String,
      enum: SUPPORTED_CURRENCIES,
      default: DEFAULT_CURRENCY,
    },
    balance: {
      type: Number,
      required: true,
      default: 0.0,
    },
    includeInAvailableBalance: {
      type: Boolean,
      default: true,
    },
    color: {
      type: String,
      default: '#198754', // Default bootstrap green
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate account names for the same user
accountSchema.index({ user: 1, name: 1 }, { unique: true });

const Account = mongoose.model('Account', accountSchema);
module.exports = Account;