import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    baseCurrency: 'PHP',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { showSuccess, showError } = useAlert();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(formData);
      await showSuccess('Account Created!', 'Welcome to Receipts!');
      navigate('/dashboard');
    } catch (error) {
      showError('Registration Failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center px-3 py-5">
      <div className="ft-card p-4 p-sm-5 w-100" style={{ maxWidth: '480px' }}>
        <div className="text-center mb-4">
          <div
            className="ft-icon-circle ft-icon-primary mx-auto mb-3"
            style={{ width: '52px', height: '52px', fontSize: '1.4rem' }}
          >
            <i className="bi bi-wallet2"></i>
          </div>
          <h1 className="h4 fw-bold mb-1">Create Your Account</h1>
          <p className="text-body-secondary small mb-0">
            Start tracking your balances, budgets & savings goals
          </p>
        </div>

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div className="row g-2">
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">First Name *</label>
              <input
                type="text"
                name="firstName"
                className="form-control rounded-3 py-2"
                placeholder="Luis"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Last Name</label>
              <input
                type="text"
                name="lastName"
                className="form-control rounded-3 py-2"
                placeholder="Optional"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label className="form-label small fw-semibold">Email Address *</label>
            <input
              type="email"
              name="email"
              className="form-control rounded-3 py-2"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="row g-2">
            <div className="col-sm-7">
              <label className="form-label small fw-semibold">Mobile Number</label>
              <input
                type="text"
                name="mobileNumber"
                className="form-control rounded-3 py-2"
                placeholder="0917 000 0000"
                value={formData.mobileNumber}
                onChange={handleChange}
              />
            </div>
            <div className="col-sm-5">
              <label className="form-label small fw-semibold">Base Currency</label>
              <select
                name="baseCurrency"
                className="form-select rounded-3 py-2"
                value={formData.baseCurrency}
                onChange={handleChange}
              >
                <option value="PHP">PHP (₱)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="SGD">SGD (S$)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label small fw-semibold">Password * (min. 6 characters)</label>
            <input
              type="password"
              name="password"
              className="form-control rounded-3 py-2"
              placeholder="Create a strong password"
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-ft-primary py-2.5 mt-2 w-100"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center small text-body-secondary mt-4 mb-0">
          Already have an account?{' '}
          <Link
            to="/login"
            className="fw-semibold text-decoration-none"
            style={{ color: 'var(--ft-primary)' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;