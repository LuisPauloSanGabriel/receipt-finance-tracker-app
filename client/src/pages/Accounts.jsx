import { useState, useEffect } from 'react';
import {
  getAccountsApi,
  createAccountApi,
  updateAccountApi,
  deleteAccountApi,
} from '../api/accountApi';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { formatCurrency } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ACCOUNT_TYPES = ['Cash', 'Bank Account', 'Savings', 'Digital Wallet', 'Credit Card', 'Other'];
const CURRENCIES = ['PHP', 'USD', 'EUR', 'GBP', 'JPY', 'SGD'];
const PRESET_COLORS = ['#4648d4', '#6b38d4', '#10b981', '#0ea5e9', '#f59e0b', '#ec4899'];

const Accounts = () => {
  const { user } = useAuth();
  const { showSuccess, showError, showConfirm } = useAlert();

  const [accounts, setAccounts] = useState([]);
  const [summary, setSummary] = useState({ totalBalance: 0, availableSpendableBalance: 0 });
  const [loading, setLoading] = useState(true);

  // Form Modal State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    accountType: 'Cash',
    currency: user?.baseCurrency || 'PHP',
    balance: '',
    includeInAvailableBalance: true,
    color: '#4648d4',
  });

  const fetchAccounts = async () => {
    try {
      const res = await getAccountsApi();
      if (res.success) {
        setAccounts(res.data || []);
        setSummary(
          res.meta || { totalBalance: 0, availableSpendableBalance: 0 }
        );
      }
    } catch (error) {
      showError('Failed to Load Accounts', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      accountType: 'Cash',
      currency: user?.baseCurrency || 'PHP',
      balance: '0',
      includeInAvailableBalance: true,
      color: '#4648d4',
    });
    setShowForm(true);
  };

  const openEditForm = (account) => {
    setEditingId(account._id);
    setFormData({
      name: account.name,
      accountType: account.accountType,
      currency: account.currency,
      balance: String(account.balance),
      includeInAvailableBalance: account.includeInAvailableBalance,
      color: account.color || '#4648d4',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        balance: Number(formData.balance),
      };

      if (editingId) {
        await updateAccountApi(editingId, payload);
        showSuccess('Account Updated', `${formData.name} has been updated.`);
      } else {
        await createAccountApi(payload);
        showSuccess('Account Created', `${formData.name} is ready to use.`);
      }
      setShowForm(false);
      fetchAccounts();
    } catch (error) {
      showError('Save Failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (account) => {
    const confirmed = await showConfirm(
      `Delete "${account.name}"?`,
      'Accounts with existing transactions cannot be deleted until those transactions are removed.'
    );
    if (!confirmed) return;

    try {
      await deleteAccountApi(account._id);
      showSuccess('Deleted', `"${account.name}" has been removed.`);
      fetchAccounts();
    } catch (error) {
      showError('Cannot Delete Account', error);
    }
  };

  if (loading) return <LoadingSpinner message="Loading your accounts..." />;

  const baseCurr = user?.baseCurrency || 'PHP';

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Accounts & Wallets</h1>
          <p className="text-body-secondary small mb-0">
            Manage your cash wallets, bank accounts, and liquid spendable balance
          </p>
        </div>

        <button type="button" onClick={openCreateForm} className="btn btn-ft-primary px-3 py-2">
          <i className="bi bi-plus-lg me-1"></i> New Account
        </button>
      </div>

      {/* Balance Overview Row */}
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <div className="ft-card ft-card-highlight p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-semibold text-body-secondary">Available Spendable Balance</span>
              <span className="badge-pastel-violet small">Liquid Funds</span>
            </div>
            <h2 className="h2 fw-bold tabular-nums mb-1">
              {formatCurrency(summary.availableSpendableBalance, baseCurr)}
            </h2>
            <p className="small text-body-secondary mb-0">
              Sum of accounts marked as included in spendable balance
            </p>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="ft-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-semibold text-body-secondary">Total Net Worth Across Accounts</span>
              <span className="badge-pastel-income small">{accounts.length} Account(s)</span>
            </div>
            <h2 className="h2 fw-bold tabular-nums mb-1">
              {formatCurrency(summary.totalBalance, baseCurr)}
            </h2>
            <p className="small text-body-secondary mb-0">
              Combined balance including locked & long-term savings
            </p>
          </div>
        </div>
      </div>

      {/* Create / Edit Account Card Form */}
      {showForm && (
        <div className="ft-card p-4 border-primary">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h6 fw-bold mb-0">
              {editingId ? 'Edit Account Details' : 'Add New Account / Wallet'}
            </h2>
            <button
              type="button"
              className="btn-close"
              onClick={() => setShowForm(false)}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Account Name *</label>
              <input
                type="text"
                className="form-control rounded-3"
                placeholder="e.g., Cash Wallet, BDO Savings, GCash"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold">Account Type</label>
              <select
                className="form-select rounded-3"
                value={formData.accountType}
                onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
              >
                {ACCOUNT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-2">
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

            <div className="col-12 col-md-3">
              <label className="form-label small fw-semibold">Current Balance</label>
              <input
                type="number"
                step="0.01"
                className="form-control rounded-3 tabular-nums"
                value={formData.balance}
                onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                required
              />
            </div>

            <div className="col-12 col-md-6 d-flex align-items-center">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="includeSpendableSwitch"
                  checked={formData.includeInAvailableBalance}
                  onChange={(e) =>
                    setFormData({ ...formData, includeInAvailableBalance: e.target.checked })
                  }
                />
                <label className="form-check-label small fw-medium" htmlFor="includeSpendableSwitch">
                  Include in Available Spendable Balance
                </label>
              </div>
            </div>

            <div className="col-12 col-md-6 d-flex align-items-center justify-content-md-end gap-2">
              <span className="small text-body-secondary me-1">Badge Color:</span>
              {PRESET_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setFormData({ ...formData, color: hex })}
                  className="rounded-circle border-0"
                  style={{
                    width: '24px',
                    height: '24px',
                    backgroundColor: hex,
                    outline: formData.color === hex ? '2px solid var(--ft-text-primary)' : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}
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
                {submitting ? 'Saving...' : editingId ? 'Update Account' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Accounts Grid */}
      {accounts.length === 0 ? (
        <div className="ft-card p-5 text-center">
          <div className="ft-icon-circle ft-icon-primary mx-auto mb-3">
            <i className="bi bi-wallet2"></i>
          </div>
          <h3 className="h6 fw-bold">No Accounts Yet</h3>
          <p className="text-body-secondary small mb-3">
            Create your first Cash Wallet or Bank Account before recording transactions.
          </p>
          <button type="button" onClick={openCreateForm} className="btn btn-ft-primary px-4">
            Create First Account
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {accounts.map((acc) => (
            <div key={acc._id} className="col-12 col-md-6 col-lg-4">
              <div className="ft-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="rounded-circle d-inline-block"
                        style={{ width: '12px', height: '12px', backgroundColor: acc.color || '#4648d4' }}
                      ></span>
                      <span className="small fw-semibold text-body-secondary">{acc.accountType}</span>
                    </div>

                    <span
                      className={`small ${
                        acc.includeInAvailableBalance ? 'badge-pastel-income' : 'badge-pastel-violet'
                      }`}
                    >
                      {acc.includeInAvailableBalance ? 'Spendable' : 'Savings / Locked'}
                    </span>
                  </div>

                  <h3 className="h5 fw-bold mb-1">{acc.name}</h3>
                  <p className="h4 fw-bold tabular-nums mb-0" style={{ color: 'var(--ft-primary)' }}>
                    {formatCurrency(acc.balance, acc.currency)}
                  </p>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                  <button
                    type="button"
                    onClick={() => openEditForm(acc)}
                    className="btn btn-sm rounded-pill px-3"
                    style={{ backgroundColor: 'var(--ft-surface-low)', color: 'var(--ft-primary)' }}
                  >
                    <i className="bi bi-pencil me-1"></i> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(acc)}
                    className="btn btn-sm rounded-pill px-3"
                    style={{ backgroundColor: 'var(--ft-expense-bg)', color: 'var(--ft-expense-text)' }}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Accounts;