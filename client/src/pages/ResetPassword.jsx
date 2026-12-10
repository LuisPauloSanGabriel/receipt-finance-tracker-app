import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resetPasswordApi } from '../api/authApi';
import { useAlert } from '../hooks/useAlert';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { showSuccess, showError } = useAlert();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return showError('Password Mismatch', 'New password and confirmation do not match.');
    }

    setSubmitting(true);
    try {
      await resetPasswordApi({ email, newPassword });
      await showSuccess('Password Updated!', 'You can now sign in with your new password.');
      navigate('/login');
    } catch (error) {
      showError('Reset Failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center px-3 py-5">
      <div className="ft-card p-4 p-sm-5 w-100" style={{ maxWidth: '430px' }}>
        <div className="text-center mb-4">
          <div
            className="ft-icon-circle ft-icon-secondary mx-auto mb-3"
            style={{ width: '52px', height: '52px', fontSize: '1.4rem' }}
          >
            <i className="bi bi-key-fill"></i>
          </div>
          <h1 className="h4 fw-bold mb-1">Reset Password</h1>
          <p className="text-body-secondary small mb-0">
            Enter your registered email and choose a new password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Registered Email</label>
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
            <label className="form-label small fw-semibold">New Password</label>
            <input
              type="password"
              className="form-control rounded-3 py-2"
              placeholder="At least 6 characters"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label small fw-semibold">Confirm New Password</label>
            <input
              type="password"
              className="form-control rounded-3 py-2"
              placeholder="Re-enter new password"
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-ft-primary py-2.5 mt-2 w-100"
          >
            {submitting ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>

        <p className="text-center small text-body-secondary mt-4 mb-0">
          Remembered your password?{' '}
          <Link
            to="/login"
            className="fw-semibold text-decoration-none"
            style={{ color: 'var(--ft-primary)' }}
          >
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;