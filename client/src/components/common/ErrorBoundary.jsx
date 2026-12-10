import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center px-3">
          <div className="ft-card p-4 p-sm-5 text-center" style={{ maxWidth: '460px' }}>
            <div
              className="ft-icon-circle ft-icon-expense mx-auto mb-3"
              style={{ width: '56px', height: '56px', fontSize: '1.5rem' }}
            >
              <i className="bi bi-exclamation-triangle-fill"></i>
            </div>
            <h1 className="h5 fw-bold mb-2">Something Went Wrong</h1>
            <p className="small text-body-secondary mb-3">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn btn-ft-primary px-4 py-2"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;