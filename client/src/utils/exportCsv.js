import { formatDate } from './formatters';

/**
 * Generates and downloads a CSV file from an array of transaction objects
 */
export const exportTransactionsToCsv = (transactions, filename = 'Receipts!-transactions.csv') => {
  if (!transactions || transactions.length === 0) return;

  const headers = [
    'Date',
    'Type',
    'Category',
    'Category Details',
    'Account',
    'Description',
    'Amount',
    'Currency',
    'Amount In Base',
    'Recurring',
  ];

  const escapeCsvCell = (value) => {
    const str = value !== null && value !== undefined ? String(value) : '';
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = transactions.map((tx) => [
    formatDate(tx.transactionDate),
    tx.type.toUpperCase(),
    tx.category,
    tx.categoryDetails || '',
    tx.account?.name || 'Unknown Account',
    tx.description || '',
    tx.type === 'expense' ? -Math.abs(tx.amount) : Math.abs(tx.amount),
    tx.currency || 'PHP',
    tx.type === 'expense' ? -Math.abs(tx.amountInBase) : Math.abs(tx.amountInBase),
    tx.isRecurring ? `Yes (${tx.recurringFrequency})` : 'No',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};