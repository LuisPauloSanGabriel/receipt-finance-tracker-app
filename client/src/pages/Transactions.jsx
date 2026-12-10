import { useState, useEffect } from 'react';
import {
  getTransactionsApi,
  getCategoriesApi,
  createTransactionApi,
  updateTransactionApi,
  deleteTransactionApi,
} from '../api/transactionApi';
import { getAccountsApi } from '../api/accountApi';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { formatCurrency, formatDate, formatDateForInput } from '../utils/formatters';
import { exportTransactionsToCsv } from '../utils/exportCsv';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CURRENCIES = ['PHP', 'USD', 'EUR', 'GBP', 'JPY', 'SGD'];

const Transactions = () => {
  const { user } = useAuth();
  const { showSuccess, showError, showConfirm } = useAlert();

  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState({ expense: [], income: [] });
  const [loading, setLoading] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    period: 'this_month',
    type: '',
    account: '',
  });

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const baseCurrency = user?.baseCurrency || 'PHP';

  const [formData, setFormData] = useState({
    account: '',
    type: 'expense',
    category: '',
    categoryDetails: '',
    amount: '',
    currency: baseCurrency,
    exchangeRateToBase: '1',
    transactionDate: formatDateForInput(),
    description: '',
    isRecurring: false,
    recurringFrequency: 'monthly',
  });

  const loadInitialData = async () => {
    try {
      const [accRes, catRes] = await Promise.all([getAccountsApi(), getCategoriesApi()]);
      if (accRes.success) setAccounts(accRes.data || []);
      if (catRes.success) setCategories(catRes.data || { expense: [], income: [] });
    } catch (error) {
      showError('Error Loading Metadata', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await getTransactionsApi(filters);
      if (res.success) {
        setTransactions(res.data || []);
      }
    } catch (error) {
      showError('Error Loading Transactions', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [filters]);

  const openCreateForm = () => {
    if (accounts.length === 0) {
      return showError(
        'No Accounts Available',
        'Please create an account or wallet on the Accounts page before adding a transaction.'
      );
    }

    const defaultExpenseCat = categories.expense[0] || 'Food & Dining';
    setEditingId(null);
    setFormData({
      account: accounts[0]._id,
      type: 'expense',
      category: defaultExpenseCat,
      categoryDetails: '',
      amount: '',
      currency: accounts[0].currency || baseCurrency,
      exchangeRateToBase: '1',
      transactionDate: formatDateForInput(),
      description: '',
      isRecurring: false,
      recurringFrequency: 'monthly',
    });
    setShowForm(true);
  };

  const openEditForm = (tx) => {
    setEditingId(tx._id);
    setFormData({
      account: tx.account?._id || tx.account,
      type: tx.type,
      category: tx.category,
      categoryDetails: tx.categoryDetails || '',
      amount: String(tx.amount),
      currency: tx.currency || baseCurrency,
      exchangeRateToBase: String(tx.exchangeRateToBase || 1),
      transactionDate: formatDateForInput(tx.transactionDate),
      description: tx.description || '',
      isRecurring: Boolean(tx.isRecurring),
      recurringFrequency: tx.recurringFrequency !== 'none' ? tx.recurringFrequency : 'monthly',
    });
    setShowForm(true);
  };

  const handleTypeChange = (newType) => {
    const validCategories = newType === 'income' ? categories.income : categories.expense;
    setFormData((prev) => ({
      ...prev,
      type: newType,
      category: validCategories[0] || '',
      categoryDetails: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        exchangeRateToBase:
          formData.currency === baseCurrency ? 1 : Number(formData.exchangeRateToBase || 1),
      };

      if (editingId) {
        await updateTransactionApi(editingId, payload);
        showSuccess('Transaction Updated', 'Account balance has been recalculated.');
      } else {
        await createTransactionApi(payload);
        showSuccess('Transaction Recorded', 'Account balance updated automatically.');
      }

      setShowForm(false);
      fetchTransactions();
    } catch (error) {
      showError('Transaction Error', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (tx) => {
    const confirmed = await showConfirm(
      'Delete Transaction?',
      `This will delete the ${tx.type} of ${formatCurrency(tx.amount, tx.currency)} and roll back the linked account balance.`
    );
    if (!confirmed) return;

    try {
      await deleteTransactionApi(tx._id);
      showSuccess('Deleted', 'Transaction removed and account balance restored.');
      fetchTransactions();
    } catch (error) {
      showError('Delete Failed', error);
    }
  };

  const activeCategoryList =
    formData.type === 'income' ? categories.income : categories.expense;

  if (loading) return <LoadingSpinner message="Loading your ledger..." />;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Page Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Transactions Ledger</h1>
          <p className="text-body-secondary small mb-0">
            Track income, expenses, and recurring bills with real-time account sync
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            onClick={() => exportTransactionsToCsv(transactions)}
            disabled={transactions.length === 0}
            className="btn btn-sm rounded-pill px-3 py-2 border-0"
            style={{
              backgroundColor: 'var(--ft-surface-low)',
              color: 'var(--ft-primary)',
              fontWeight: 600,
            }}
          >
            <i className="bi bi-download me-1"></i> Export CSV
          </button>

          <button type="button" onClick={openCreateForm} className="btn btn-ft-primary px-3 py-2">
            <i className="bi bi-plus-lg me-1"></i> Add Transaction
          </button>
        </div>
      </div>

      {/* Create / Edit Transaction Form */}
      {showForm && (
        <div className="ft-card p-4 border-primary">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h6 fw-bold mb-0">
              {editingId ? 'Edit Transaction' : 'Record New Transaction'}
            </h2>
            <button
              type="button"
              className="btn-close"
              onClick={() => setShowForm(false)}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit} className="row g-3">
            {/* Income vs Expense Toggle Pills */}
            <div className="col-12">
              <div className="btn-group w-100" role="group">
                <button
                  type="button"
                  onClick={() => handleTypeChange('expense')}
                  className={`btn py-2 fw-semibold ${
                    formData.type === 'expense' ? 'btn-danger' : 'btn-outline-secondary'
                  }`}
                >
                  <i className="bi bi-arrow-down-circle me-1"></i> Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('income')}
                  className={`btn py-2 fw-semibold ${
                    formData.type === 'income' ? 'btn-success' : 'btn-outline-secondary'
                  }`}
                >
                  <i className="bi bi-arrow-up-circle me-1"></i> Income
                </button>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Account / Wallet *</label>
              <select
                className="form-select rounded-3"
                value={formData.account}
                onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                required
              >
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name} ({formatCurrency(acc.balance, acc.currency)})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Category *</label>
              <select
                className="form-select rounded-3"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                {activeCategoryList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Date *</label>
              <input
                type="date"
                className="form-control rounded-3"
                value={formData.transactionDate}
                onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })}
                required
              />
            </div>

            {/* Extra Details field shown prominently when "Others" is chosen */}
            {formData.category === 'Others' && (
              <div className="col-12">
                <label className="form-label small fw-semibold">
                  Specify Details for &quot;Others&quot; *
                </label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  placeholder="e.g., Pet grooming, Side gig bonus, Home repair..."
                  value={formData.categoryDetails}
                  onChange={(e) => setFormData({ ...formData, categoryDetails: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold">Currency</label>
              <select
                className="form-select rounded-3"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold">Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="form-control rounded-3 tabular-nums"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>

            {formData.currency !== baseCurrency && (
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">
                  Rate (1 {formData.currency} → {baseCurrency})
                </label>
                <input
                  type="number"
                  step="0.0001"
                  min="0.0001"
                  className="form-control rounded-3 tabular-nums"
                  value={formData.exchangeRateToBase}
                  onChange={(e) =>
                    setFormData({ ...formData, exchangeRateToBase: e.target.value })
                  }
                  required
                />
              </div>
            )}

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Description / Note</label>
              <input
                type="text"
                className="form-control rounded-3"
                placeholder="Optional note or merchant name"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* Recurring Settings */}
            <div className="col-12 d-flex flex-wrap align-items-center gap-3 pt-1">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="recurringSwitch"
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                />
                <label className="form-check-label small fw-semibold" htmlFor="recurringSwitch">
                  Recurring Transaction (Auto-repeat)
                </label>
              </div>

              {formData.isRecurring && (
                <select
                  className="form-select form-select-sm rounded-pill w-auto"
                  value={formData.recurringFrequency}
                  onChange={(e) =>
                    setFormData({ ...formData, recurringFrequency: e.target.value })
                  }
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              )}
            </div>

            <div className="col-12 d-flex justify-content-end gap-2 pt-2">
              <button
                type="button"
                className="btn btn-light rounded-pill px-3"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn btn-ft-primary px-4">
                {submitting ? 'Saving...' : editingId ? 'Update Transaction' : 'Save Transaction'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="ft-card p-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-sm-4">
            <select
              className="form-select form-select-sm rounded-pill"
              value={filters.period}
              onChange={(e) => setFilters({ ...filters, period: e.target.value })}
            >
              <option value="this_month">Period: This Month</option>
              <option value="last_month">Period: Last Month</option>
              <option value="ytd">Period: Year to Date</option>
              <option value="all">Period: All Time</option>
            </select>
          </div>

          <div className="col-6 col-sm-4">
            <select
              className="form-select form-select-sm rounded-pill"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
          </div>

          <div className="col-6 col-sm-4">
            <select
              className="form-select form-select-sm rounded-pill"
              value={filters.account}
              onChange={(e) => setFilters({ ...filters, account: e.target.value })}
            >
              <option value="">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="ft-card overflow-hidden">
        {transactions.length === 0 ? (
          <div className="p-5 text-center">
            <p className="text-body-secondary small mb-0">
              No transactions found for the selected filters.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr className="small text-body-secondary">
                  <th className="ps-4">Date</th>
                  <th>Category & Details</th>
                  <th>Account</th>
                  <th>Description</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="ps-4 small text-nowrap">{formatDate(tx.transactionDate)}</td>
                    <td>
                      <div className="fw-semibold small d-flex align-items-center gap-1">
                        <span>{tx.category}</span>
                        {tx.isRecurring && (
                          <i
                            className="bi bi-arrow-repeat"
                            style={{ color: 'var(--ft-primary)' }}
                            title={`Recurring (${tx.recurringFrequency})`}
                          ></i>
                        )}
                      </div>
                      {tx.categoryDetails && (
                        <span className="text-body-secondary" style={{ fontSize: '0.75rem' }}>
                          {tx.categoryDetails}
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className="badge rounded-pill fw-medium"
                        style={{
                          backgroundColor: 'var(--ft-surface-low)',
                          color: 'var(--ft-text-primary)',
                        }}
                      >
                        {tx.account?.name || 'Account'}
                      </span>
                    </td>
                    <td className="small text-body-secondary">{tx.description || '—'}</td>
                    <td className="text-end text-nowrap">
                      <span
                        className={`small tabular-nums ${
                          tx.type === 'income' ? 'badge-pastel-income' : 'badge-pastel-expense'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, tx.currency)}
                      </span>
                    </td>
                    <td className="text-end pe-4 text-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditForm(tx)}
                        className="btn btn-sm btn-link text-decoration-none p-1 me-1"
                        style={{ color: 'var(--ft-primary)' }}
                        title="Edit"
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tx)}
                        className="btn btn-sm btn-link text-danger text-decoration-none p-1"
                        title="Delete"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;