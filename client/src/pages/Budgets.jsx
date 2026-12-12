import { useState, useEffect } from 'react';
import { getBudgetsApi, upsertBudgetApi, deleteBudgetApi } from '../api/budgetApi.js';
import { getCategoriesApi } from '../api/transactionApi';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { formatCurrency } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const Budgets = () => {
  const { user } = useAuth();
  const { showSuccess, showError, showConfirm } = useAlert();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [budgets, setBudgets] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('');
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const baseCurrency = user?.baseCurrency || 'PHP';

  const fetchBudgets = async () => {
    try {
      const res = await getBudgetsApi(selectedMonth, selectedYear);
      if (res.success) {
        setBudgets(res.data || []);
      }
    } catch (error) {
      showError('Error Loading Budgets', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategoriesApi().then((res) => {
      if (res.success && res.data?.expense) {
        setExpenseCategories(res.data.expense);
        setCategory(res.data.expense[0]);
      }
    });
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [selectedMonth, selectedYear]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await upsertBudgetApi({
        category,
        monthlyLimit: Number(monthlyLimit),
        month: selectedMonth,
        year: selectedYear,
      });
      showSuccess('Budget Saved', `Monthly cap set for ${category}.`);
      setMonthlyLimit('');
      setShowForm(false);
      fetchBudgets();
    } catch (error) {
      showError('Save Failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (budget) => {
    const confirmed = await showConfirm(
      `Remove ${budget.category} budget?`,
      'Your logged transactions will remain untouched.'
    );
    if (!confirmed) return;

    try {
      await deleteBudgetApi(budget._id);
      showSuccess('Removed', 'Budget limit deleted.');
      fetchBudgets();
    } catch (error) {
      showError('Delete Failed', error);
    }
  };

  if (loading) return <LoadingSpinner message="Loading monthly budgets..." />;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header & Month Selector */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Monthly Budgets</h1>
          <p className="text-body-secondary small mb-0">
            Set spending guardrails per expense category and track real-time consumption
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm rounded-pill"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm rounded-pill"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {[2025, 2026, 2027].map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="btn btn-ft-primary btn-sm px-3 py-2 text-nowrap"
          >
            <i className="bi bi-plus-lg me-1"></i> Set Budget
          </button>
        </div>
      </div>

      {/* Set / Update Budget Form */}
      {showForm && (
        <div className="ft-card p-4 border-primary">
          <h2 className="h6 fw-bold mb-3">
            Set Category Cap for {MONTHS[selectedMonth - 1]} {selectedYear}
          </h2>
          <form onSubmit={handleSaveBudget} className="row g-3 align-items-end">
            <div className="col-12 col-md-5">
              <label className="form-label small fw-semibold">Expense Category</label>
              <select
                className="form-select rounded-3"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {expenseCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">
                Monthly Limit ({baseCurrency})
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="form-control rounded-3 tabular-nums"
                placeholder="5000"
                value={monthlyLimit}
                onChange={(e) => setMonthlyLimit(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-3 d-flex gap-2">
              <button type="submit" disabled={submitting} className="btn btn-ft-primary w-100 py-2">
                {submitting ? 'Saving...' : 'Save Cap'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Budget Cards */}
      {budgets.length === 0 ? (
        <div className="ft-card p-5 text-center">
          <p className="text-body-secondary small mb-0">
            No budgets configured for {MONTHS[selectedMonth - 1]} {selectedYear}. Click &quot;Set Budget&quot; to add one.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {budgets.map((b) => {
            const barColor =
              b.status === 'exceeded'
                ? '#dc2626'
                : b.status === 'warning'
                ? '#f59e0b'
                : 'var(--ft-primary)';

            return (
              <div key={b._id} className="col-12 col-md-6">
                <div className="ft-card p-4 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h3 className="h6 fw-bold mb-0">{b.category}</h3>
                      <span className="small text-body-secondary tabular-nums">
                        {formatCurrency(b.spent, baseCurrency)} spent of{' '}
                        {formatCurrency(b.monthlyLimit, baseCurrency)}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <span
                        className={`small ${
                          b.status === 'exceeded'
                            ? 'badge-pastel-expense'
                            : b.status === 'warning'
                            ? 'badge-pastel-violet'
                            : 'badge-pastel-income'
                        }`}
                      >
                        {b.percentageUsed}%
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(b)}
                        className="btn btn-sm btn-link text-danger p-0"
                        title="Remove budget"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>

                  <div
                    className="progress rounded-pill my-3"
                    style={{ height: '10px', backgroundColor: 'var(--ft-surface-container)' }}
                  >
                    <div
                      className="progress-bar rounded-pill"
                      role="progressbar"
                      style={{
                        width: `${Math.min(100, b.percentageUsed)}%`,
                        backgroundColor: barColor,
                      }}
                    ></div>
                  </div>

                  <div className="d-flex justify-content-between small text-body-secondary">
                    <span>
                      {b.status === 'exceeded'
                        ? `Exceeded by ${formatCurrency(b.spent - b.monthlyLimit, baseCurrency)}`
                        : `${formatCurrency(b.remaining, baseCurrency)} remaining`}
                    </span>
                    <span className="text-capitalize fw-semibold">{b.status}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Budgets;