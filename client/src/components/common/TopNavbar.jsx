import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const TopNavbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/transactions', label: 'Transactions' },
    { path: '/accounts', label: 'Accounts' },
    { path: '/budgets', label: 'Budgets' },
    { path: '/goals', label: 'Goals' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitials = user?.firstName
    ? `${user.firstName.charAt(0)}${user.lastName ? user.lastName.charAt(0) : ''}`.toUpperCase()
    : 'U';

  return (
    <header className="navbar fixed-top ft-top-navbar px-3 px-lg-4">
      <div className="container-xl d-flex align-items-center justify-content-between">
        {/* Brand Logo */}
        <Link to="/dashboard" className="d-flex align-items-center gap-2 text-decoration-none">
          <div className="ft-icon-circle ft-icon-primary" style={{ width: '36px', height: '36px' }}>
            <i className="bi bi-wallet2"></i>
          </div>
          <span className="fw-bold fs-5 tracking-tight" style={{ color: 'var(--ft-text-primary)' }}>
            Receipts!
          </span>
        </Link>

        {/* Desktop & Tablet Navigation Links (>= 768px) */}
        <nav className="d-none d-md-flex align-items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `ft-nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center border-0"
            style={{
              width: '38px',
              height: '38px',
              backgroundColor: 'var(--ft-surface-low)',
              color: 'var(--ft-primary)',
            }}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle color theme"
          >
            <i className={`bi ${theme === 'light' ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`}></i>
          </button>

          <Link
            to="/transactions"
            className="btn btn-ft-primary btn-sm px-3 py-2 d-flex align-items-center gap-1"
          >
            <i className="bi bi-plus-lg"></i>
            <span className="d-none d-sm-inline">Add Transaction</span>
            <span className="d-inline d-sm-none">Add</span>
          </Link>

          <Link
            to="/profile"
            className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center border-0 fw-bold"
            style={{
              width: '38px',
              height: '38px',
              backgroundColor: 'var(--ft-secondary-fixed)',
              color: 'var(--ft-secondary)',
              fontSize: '0.82rem',
            }}
            title={`${user?.firstName || 'User'} — Profile`}
          >
            {userInitials}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm rounded-circle d-none d-sm-flex align-items-center justify-content-center border-0"
            style={{
              width: '38px',
              height: '38px',
              backgroundColor: 'var(--ft-expense-bg)',
              color: 'var(--ft-expense-text)',
            }}
            title="Sign Out"
            aria-label="Sign Out"
          >
            <i className="bi bi-box-arrow-right"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;