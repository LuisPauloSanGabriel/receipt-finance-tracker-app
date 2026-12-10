import { useState, useEffect } from 'react';
import {
  getGoalsApi,
  createGoalApi,
  contributeToGoalApi,
  deleteGoalApi,
} from '../api/goalApi';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';
import { formatCurrency, formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Goals = () => {
  const { user } = useAuth();
  const { showSuccess, showError, showConfirm } = useAlert();

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '0',
    targetDate: '',
  });

  // Track inline contribution input per goal ID
  const [contributions, setContributions] = useState({});

  const baseCurrency = user?.baseCurrency || 'PHP';

  const fetchGoals = async () => {
    try {
      const res = await getGoalsApi();
      if (res.success) {
        setGoals(res.data || []);
      }
    } catch (error) {
      showError('Error Loading Goals', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createGoalApi({
        title: formData.title,
        targetAmount: Number(formData.targetAmount),
        currentAmount: Number(formData.currentAmount || 0),
        targetDate: formData.targetDate || null,
      });
      showSuccess('Goal Created!', `"${formData.title}" added to your milestones.`);
      setFormData({ title: '', targetAmount: '', currentAmount: '0', targetDate: '' });
      setShowForm(false);
      fetchGoals();
    } catch (error) {
      showError('Create Failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleContribute = async (goalId, isWithdrawal = false) => {
    const rawAmount = Number(contributions[goalId]);
    if (!rawAmount || rawAmount <= 0) {
      return showError('Invalid Amount', 'Please enter an amount greater than zero.');
    }

    const delta = isWithdrawal ? -rawAmount : rawAmount;
    try {
      await contributeToGoalApi(goalId, delta);
      showSuccess(
        isWithdrawal ? 'Funds Withdrawn' : 'Contribution Added!',
        'Savings goal progress updated.'
      );
      setContributions((prev) => ({ ...prev, [goalId]: '' }));
      fetchGoals();
    } catch (error) {
      showError('Update Failed', error);
    }
  };

  const handleDelete = async (goal) => {
    const confirmed = await showConfirm(
      `Delete "${goal.title}"?`,
      'This will permanently remove this savings goal.'
    );
    if (!confirmed) return;

    try {
      await deleteGoalApi(goal._id);
      showSuccess('Deleted', 'Savings goal removed.');
      fetchGoals();
    } catch (error) {
      showError('Delete Failed', error);
    }
  };

  if (loading) return <LoadingSpinner message="Loading savings goals..." />;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Savings Goals</h1>
          <p className="text-body-secondary small mb-0">
            Set target milestones and track your progress toward financial freedom
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="btn btn-ft-primary px-3 py-2"
        >
          <i className="bi bi-plus-lg me-1"></i> New Goal
        </button>
      </div>

      {/* Create Goal Form */}
      {showForm && (
        <div className="ft-card p-4 border-primary">
          <h2 className="h6 fw-bold mb-3">Create New Savings Goal</h2>
          <form onSubmit={handleCreateGoal} className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Goal Title *</label>
              <input
                type="text"
                className="form-control rounded-3"
                placeholder="e.g., 6-Month Emergency Fund"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold">Target Amount *</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="form-control rounded-3 tabular-nums"
                placeholder="50000"
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                required
              />
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold">Initial Saved</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control rounded-3 tabular-nums"
                value={formData.currentAmount}
                onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-3">
              <label className="form-label small fw-semibold">Target Date (Optional)</label>
              <input
                type="date"
                className="form-control rounded-3"
                value={formData.targetDate}
                onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
              />
            </div>

            <div className="col-12 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light rounded-pill px-3"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn btn-ft-primary px-4">
                {submitting ? 'Creating...' : 'Create Goal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="ft-card p-5 text-center">
          <p className="text-body-secondary small mb-0">
            No savings goals yet. Click &quot;New Goal&quot; to set your first target.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {goals.map((goal) => (
            <div key={goal._id} className="col-12 col-md-6">
              <div className="ft-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h3 className="h6 fw-bold mb-1 d-flex align-items-center gap-2">
                        <span>{goal.title}</span>
                        {goal.isAchieved && (
                          <span className="badge-pastel-income small">
                            <i className="bi bi-check-circle-fill me-1"></i> Achieved!
                          </span>
                        )}
                      </h3>
                      <span className="small text-body-secondary">
                        Target Date: {formatDate(goal.targetDate)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(goal)}
                      className="btn btn-sm btn-link text-danger p-0"
                      title="Delete goal"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>

                  <div className="d-flex justify-content-between align-items-baseline mt-3 mb-1">
                    <span className="h5 fw-bold tabular-nums mb-0" style={{ color: 'var(--ft-primary)' }}>
                      {formatCurrency(goal.currentAmount, baseCurrency)}
                    </span>
                    <span className="small text-body-secondary tabular-nums">
                      of {formatCurrency(goal.targetAmount, baseCurrency)} ({goal.progressPercentage}%)
                    </span>
                  </div>

                  <div
                    className="progress rounded-pill mb-3"
                    style={{ height: '10px', backgroundColor: 'var(--ft-surface-container)' }}
                  >
                    <div
                      className="progress-bar rounded-pill"
                      role="progressbar"
                      style={{
                        width: `${goal.progressPercentage}%`,
                        backgroundColor: goal.isAchieved ? '#10b981' : 'var(--ft-primary)',
                      }}
                    ></div>
                  </div>
                </div>

                {/* Quick Add / Withdraw Funds */}
                <div className="input-group input-group-sm pt-2 border-top">
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control tabular-nums"
                    placeholder="Amount..."
                    value={contributions[goal._id] || ''}
                    onChange={(e) =>
                      setContributions((prev) => ({ ...prev, [goal._id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => handleContribute(goal._id, false)}
                    className="btn btn-success fw-semibold"
                  >
                    + Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleContribute(goal._id, true)}
                    className="btn btn-outline-secondary"
                  >
                    - Withdraw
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

export default Goals;