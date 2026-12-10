import { NavLink } from 'react-router-dom';

const BottomNavbar = () => {
  const mobileNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { path: '/transactions', label: 'Ledger', icon: 'bi-receipt' },
    { path: '/accounts', label: 'Accounts', icon: 'bi-wallet2' },
    { path: '/budgets', label: 'Budgets', icon: 'bi-pie-chart-fill' },
    { path: '/goals', label: 'Goals', icon: 'bi-flag-fill' },
  ];

  return (
    <nav className="fixed-bottom d-flex d-md-none align-items-center justify-content-around ft-bottom-navbar px-2">
      {mobileNavItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => `ft-bottom-link ${isActive ? 'active' : ''}`}
        >
          <i className={`bi ${item.icon}`}></i>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNavbar;