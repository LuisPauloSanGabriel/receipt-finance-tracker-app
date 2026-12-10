import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../hooks/useAlert';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showSuccess, showError } = useAlert();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login({ email, password });
      await showSuccess('Welcome back!', 'Signed in to Receipts!');
      navigate('/dashboard');
    } catch (error) {
      showError('Login Failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center px-3 py-5">
      {/* Top-right theme switcher */}
      <div className="position-fixed top-0 end-0 p-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-sm rounded-circle border-0"
          style={{
            width: '40px',
            height: '40px',
            backgroundColor: 'var(--ft-surface-card)',
            color: 'var(--ft-primary)',
            boxShadow: 'var(--ft-card-shadow)',
          }}
          aria-label="Toggle Theme"
        >
          <i className={`bi ${theme === 'light' ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`}></i>
        </button>
      </div>

      <div className="ft-card p-4 p-sm-5 w-100" style={{ maxWidth: '430px' }}>
        <div className="text-center mb-4">
          <div
            className="ft-icon-circle ft-icon-primary mx-auto mb-3"
            style={{ width: '52px', height: '52px', fontSize: '1.4rem' }}
          >
            <i className="bi bi-wallet2"></i>
          </div>
          <h1 className="h4 fw-bold mb-1">Welcome to Receipts!</h1>
          <p className="text-body-secondary small mb-0">
            Sign in to manage your accounts, budgets & cashflow
          </p>
        </div>

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control rounded-3 py-2"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label small fw-semibold mb-0">Password</label>
              <Link
                to="/reset-password"
                className="small text-decoration-none fw-medium"
                style={{ color: 'var(--ft-primary)' }}
              >
                Forgot password?
              </Link>
            </div>
            <div className="input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control rounded-start-3 py-2"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn btn-outline-secondary rounded-end-3"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-ft-primary py-2.5 mt-2 w-100"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center small text-body-secondary mt-4 mb-0">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="fw-semibold text-decoration-none"
            style={{ color: 'var(--ft-primary)' }}
          >
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;