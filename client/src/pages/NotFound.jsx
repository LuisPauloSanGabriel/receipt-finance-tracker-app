import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-3">
      <div className="ft-card p-4 p-sm-5 text-center" style={{ maxWidth: '440px' }}>
        <div
          className="ft-icon-circle ft-icon-primary mx-auto mb-3"
          style={{ width: '56px', height: '56px', fontSize: '1.5rem' }}
        >
          <i className="bi bi-compass"></i>
        </div>
        <span className="badge-pastel-violet small mb-2 d-inline-block">404 Error</span>
        <h1 className="h4 fw-bold mb-2">Page Not Found</h1>
        <p className="small text-body-secondary mb-4">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link to="/dashboard" className="btn btn-ft-primary px-4 py-2">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;