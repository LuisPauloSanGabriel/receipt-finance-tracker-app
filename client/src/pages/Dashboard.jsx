import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardSummaryApi } from '../api/dashboardApi';
import { getBudgetsApi } from '../api/budgetApi.js';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { formatCurrency, formatDate } from '../utils/formatters';
import CashflowChart from '../components/dashboard/CashflowChart';
import CategoryDoughnutChart from '../components/dashboard/CategoryDoughnutChart';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const { showError } = useAlert();

  const [summary, setSummary] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [cacheStatus, setCacheStatus] = useState('MISS');
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const now = new Date();
      const [dashRes, budgetRes] = await Promise.all([
        getDashboardSummaryApi(),
        getBudgetsApi(now.getMonth() + 1, now.getFullYear()),
      ]);

      if (dashRes.success) {
        setSummary(dashRes.data);
        setCacheStatus(dashRes.cacheStatus);
      }
      if (budgetRes.success) {
        setBudgets(budgetRes.data || []);
      }
    } catch (error) {
      showError('Dashboard Error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner message="Compiling your financial overview..." />;

  const kpis = summary?.kpis || {
    availableSpendableBalance: 0,
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    netMonthlySavings: 0,
    baseCurrency: user?.baseCurrency || 'PHP',
  };

  const currency = kpis.baseCurrency || user?.baseCurrency || 'PHP';
  const currentMonthLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const expenseRatio =
    kpis.monthlyIncome > 0
      ? Math.round((kpis.monthlyExpenses / kpis.monthlyIncome) * 100)
      : 0;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Greeting Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">
            Welcome back, {user?.firstName || 'there'} 👋
          </h1>
          <p className="text-body-secondary small mb-0">
            Financial overview for {currentMonthLabel}
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span
            className="badge rounded-pill px-3 py-2 small"
            style={{
              backgroundColor: 'var(--ft-surface-low)',
              color: 'var(--ft-text-secondary)',
              fontWeight: 600,
            }}
            title="Indicates whether response was served from Redis in-memory cache"
          >
            <i className="bi bi-lightning-charge-fill me-1" style={{ color: 'var(--ft-primary)' }}></i>
            Redis: {cacheStatus}
          </span>

          <Link to="/transactions" className="btn btn-ft-primary btn-sm px-3 py-2">
            <i className="bi bi-plus-lg me-1"></i> Record Entry
          </Link>
        </div>
      </div>

      {/* Top Row: 4 Soft KPI Summary Cards */}
      <div className="row g-3">
        {/* Card 1: Available Spendable Balance */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ft-card ft-card-highlight p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="ft-icon-circle ft-icon-primary">
                <i className="bi bi-wallet2"></i>
              </div>
              <span className="badge-pastel-violet small">Primary Safe</span>
            </div>
            <p className="text-body-secondary small fw-medium mb-1">Available Spendable Balance</p>
            <h2 className="h4 fw-bold tabular-nums mb-2">
              {formatCurrency(kpis.availableSpendableBalance, currency)}
            </h2>
            <div className="d-flex align-items-center gap-1 small text-body-secondary">
              <i className="bi bi-shield-check" style={{ color: 'var(--ft-primary)' }}></i>
              <span>Liquid wallets & cash</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Net Balance */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="ft-icon-circle ft-icon-secondary">
                <i className="bi bi-bank"></i>
              </div>
              <span
                className={`small ${
                  kpis.netMonthlySavings >= 0 ? 'badge-pastel-income' : 'badge-pastel-expense'
                }`}
              >
                {kpis.netMonthlySavings >= 0 ? '+' : ''}
                {formatCurrency(kpis.netMonthlySavings, currency)} net
              </span>
            </div>
            <p className="text-body-secondary small fw-medium mb-1">Total Net Balance</p>
            <h2 className="h4 fw-bold tabular-nums mb-2">
              {formatCurrency(kpis.totalBalance, currency)}
            </h2>
            <p className="small text-body-secondary mb-0">Across all linked accounts</p>
          </div>
        </div>

        {/* Card 3: Monthly Income */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="ft-icon-circle ft-icon-primary">
                <i className="bi bi-graph-up-arrow"></i>
              </div>
              <span className="badge-pastel-income small">Inflow</span>
            </div>
            <p className="text-body-secondary small fw-medium mb-1">Monthly Income</p>
            <h2 className="h4 fw-bold tabular-nums mb-2">
              {formatCurrency(kpis.monthlyIncome, currency)}
            </h2>
            <p className="small text-body-secondary mb-0">Current month total</p>
          </div>
        </div>

        {/* Card 4: Monthly Expenses */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="ft-icon-circle ft-icon-expense">
                <i className="bi bi-graph-down-arrow"></i>
              </div>
              <span className="badge-pastel-expense small">{expenseRatio}% of income</span>
            </div>
            <p className="text-body-secondary small fw-medium mb-1">Monthly Expenses</p>
            <h2 className="h4 fw-bold tabular-nums mb-2">
              {formatCurrency(kpis.monthlyExpenses, currency)}
            </h2>
            <p className="small text-body-secondary mb-0">Current month spending</p>
          </div>
        </div>
      </div>

      {/* Middle Row: 6-Month Cashflow Bar Chart & Category Doughnut Chart */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="ft-card p-4 h-100">
            <div className="mb-3">
              <h2 className="h6 fw-bold mb-0">6-Month Cashflow Trend</h2>
              <p className="small text-body-secondary mb-0">
                Monthly income vs. expenses in {currency}
              </p>
            </div>
            <CashflowChart trendData={summary?.cashflowTrend || []} currency={currency} />
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="ft-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 className="h6 fw-bold mb-0">Expense Breakdown</h2>
                <p className="small text-body-secondary mb-0">Spending distribution this month</p>
              </div>
              <span className="badge-pastel-violet small">
                {summary?.categoryBreakdown?.length || 0} Categories
              </span>
            </div>
            <CategoryDoughnutChart
              categories={summary?.categoryBreakdown || []}
              totalExpenses={kpis.monthlyExpenses}
              currency={currency}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Transactions & Monthly Budget Progress */}
      <div className="row g-3">
        {/* Recent Transactions */}
        <div className="col-12 col-lg-7">
          <div className="ft-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h2 className="h6 fw-bold mb-0">Recent Transactions</h2>
                  <p className="small text-body-secondary mb-0">Latest 5 recorded entries</p>
                </div>
                <Link
                  to="/transactions"
                  className="btn btn-sm rounded-pill px-3"
                  style={{ backgroundColor: 'var(--ft-surface-low)', color: 'var(--ft-primary)', fontWeight: 600 }}
                >
                  View All
                </Link>
              </div>

              {!summary?.recentTransactions || summary.recentTransactions.length === 0 ? (
                <p className="small text-body-secondary py-4 text-center mb-0">
                  No transactions recorded yet. Click &quot;Record Entry&quot; to log your first one!
                </p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {summary.recentTransactions.map((tx) => (
                    <div
                      key={tx._id}
                      className="d-flex align-items-center justify-content-between p-2.5 rounded-3"
                      style={{ backgroundColor: 'var(--ft-surface-low)' }}
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <div
                          className={`ft-icon-circle ${
                            tx.type === 'income' ? 'ft-icon-primary' : 'ft-icon-expense'
                          }`}
                          style={{ width: '38px', height: '38px', fontSize: '1rem' }}
                        >
                          <i
                            className={`bi ${
                              tx.type === 'income' ? 'bi-arrow-down-left' : 'bi-arrow-up-right'
                            }`}
                          ></i>
                        </div>
                        <div className="min-w-0">
                          <div className="fw-semibold small text-truncate d-flex align-items-center gap-1">
                            <span>{tx.description || tx.category}</span>
                            {tx.isRecurring && (
                              <i
                                className="bi bi-arrow-repeat"
                                style={{ color: 'var(--ft-primary)' }}
                              ></i>
                            )}
                          </div>
                          <div className="text-body-secondary" style={{ fontSize: '0.75rem' }}>
                            {formatDate(tx.transactionDate)} · {tx.account?.name || 'Account'}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`small tabular-nums flex-shrink-0 ms-2 ${
                          tx.type === 'income' ? 'badge-pastel-income' : 'badge-pastel-expense'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, tx.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Monthly Budget Progress */}
        <div className="col-12 col-lg-5">
          <div className="ft-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h2 className="h6 fw-bold mb-0">Monthly Budget Caps</h2>
                <p className="small text-body-secondary mb-0">Active category limits</p>
              </div>
              <Link
                to="/budgets"
                className="btn btn-sm rounded-pill px-3"
                style={{ backgroundColor: 'var(--ft-surface-low)', color: 'var(--ft-primary)', fontWeight: 600 }}
              >
                Manage
              </Link>
            </div>

            {budgets.length === 0 ? (
              <p className="small text-body-secondary py-4 text-center mb-0">
                No budgets set for this month yet.
              </p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {budgets.slice(0, 4).map((b) => {
                  const barColor =
                    b.status === 'exceeded'
                      ? '#dc2626'
                      : b.status === 'warning'
                      ? '#f59e0b'
                      : 'var(--ft-primary)';

                  return (
                    <div key={b._id}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold">
                          {b.category}{' '}
                          <span style={{ color: 'var(--ft-primary)' }}>({b.percentageUsed}%)</span>
                        </span>
                        <span className="text-body-secondary tabular-nums">
                          {formatCurrency(b.spent, currency)} / {formatCurrency(b.monthlyLimit, currency)}
                        </span>
                      </div>
                      <div
                        className="progress rounded-pill"
                        style={{ height: '8px', backgroundColor: 'var(--ft-surface-container)' }}
                      >
                        <div
                          className="progress-bar rounded-pill"
                          style={{
                            width: `${Math.min(100, b.percentageUsed)}%`,
                            backgroundColor: barColor,
                          }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;