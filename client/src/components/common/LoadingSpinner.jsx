const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 my-4">
      <div
        className="spinner-border mb-2"
        role="status"
        style={{ color: 'var(--ft-primary)', width: '2.25rem', height: '2.25rem' }}
      >
        <span className="visually-hidden">{message}</span>
      </div>
      <span className="small text-body-secondary fw-medium">{message}</span>
    </div>
  );
};

export default LoadingSpinner;