import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../hooks/useAlert';

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const { showSuccess, showError } = useAlert();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    baseCurrency: 'PHP',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        mobileNumber: user.mobileNumber || '',
        baseCurrency: user.baseCurrency || 'PHP',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(formData);
      showSuccess('Profile Updated', 'Your settings have been saved.');
    } catch (error) {
      showError('Update Failed', error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-7">
        <div className="ft-card p-4">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="ft-icon-circle ft-icon-primary fw-bold"
                style={{ width: '54px', height: '54px', fontSize: '1.25rem' }}
              >
                {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <h1 className="h5 fw-bold mb-0">
                  {user?.firstName} {user?.lastName}
                </h1>
                <span className="small text-body-secondary">{user?.email}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm rounded-pill px-3 py-2 border-0"
              style={{
                backgroundColor: 'var(--ft-expense-bg)',
                color: 'var(--ft-expense-text)',
                fontWeight: 600,
              }}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Sign Out
            </button>
          </div>

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-control rounded-3"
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
                  className="form-control rounded-3"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-7">
                <label className="form-label small fw-semibold">Mobile Number</label>
                <input
                  type="text"
                  name="mobileNumber"
                  className="form-control rounded-3"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                />
              </div>
              <div className="col-sm-5">
                <label className="form-label small fw-semibold">Base Currency</label>
                <select
                  name="baseCurrency"
                  className="form-select rounded-3"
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

            <div className="d-flex justify-content-end mt-2">
              <button type="submit" disabled={saving} className="btn btn-ft-primary px-4 py-2">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;