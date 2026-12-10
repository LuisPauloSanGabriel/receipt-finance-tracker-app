const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

/**
 * Advances a given date by the specified recurring frequency
 * @param {Date|string} currentDate
 * @param {string} frequency - 'daily' | 'weekly' | 'monthly' | 'yearly'
 * @returns {Date|null}
 */
const calculateNextOccurrence = (currentDate, frequency) => {
  const date = new Date(currentDate);

  switch (frequency) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      return date;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      return date;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      return date;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      return date;
    default:
      return null;
  }
};

/**
 * Checks for any recurring transactions whose nextOccurrence <= now,
 * creates the new transaction entry, updates the linked account balance,
 * and advances nextOccurrence on the template transaction.
 * @param {string} userId
 */
const processDueRecurringTransactions = async (userId) => {
  const now = new Date();

  const dueTemplates = await Transaction.find({
    user: userId,
    isRecurring: true,
    recurringFrequency: { $ne: 'none' },
    nextOccurrence: { $lte: now },
  });

  for (const template of dueTemplates) {
    let nextDate = new Date(template.nextOccurrence);

    // Loop in case multiple periods elapsed since the user last logged in
    while (nextDate <= now) {
      const account = await Account.findOne({ _id: template.account, user: userId });

      if (account) {
        // Create the spawned transaction (marked isRecurring: false so only the template spawns future ones)
        await Transaction.create({
          user: template.user,
          account: template.account,
          type: template.type,
          category: template.category,
          categoryDetails: template.categoryDetails,
          amount: template.amount,
          currency: template.currency,
          exchangeRateToBase: template.exchangeRateToBase,
          amountInBase: template.amountInBase,
          transactionDate: new Date(nextDate),
          description: template.description
            ? `${template.description} (Recurring)`
            : 'Recurring transaction',
          isRecurring: false,
          recurringFrequency: 'none',
          nextOccurrence: null,
        });

        // Update account balance
        const delta = template.type === 'income' ? template.amount : -template.amount;
        account.balance += delta;
        await account.save();
      }

      nextDate = calculateNextOccurrence(nextDate, template.recurringFrequency);
      if (!nextDate) break;
    }

    // Save the updated future occurrence date on the recurring template
    template.nextOccurrence = nextDate;
    await template.save();
  }
};

module.exports = {
  calculateNextOccurrence,
  processDueRecurringTransactions,
};