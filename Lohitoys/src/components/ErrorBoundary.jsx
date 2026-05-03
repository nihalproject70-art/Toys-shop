import { Component } from 'react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-dark-50 p-4 text-center">
          <div className="glass-card p-10 max-w-lg">
            <span className="text-6xl mb-6 block">⚠️</span>
            <h1 className="font-outfit font-black text-3xl mb-4 text-dark-800">Something went wrong</h1>
            <p className="text-dark-500 mb-8 leading-relaxed">
              We're sorry for the inconvenience. Our team has been notified.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => window.location.reload()} 
                className="btn-primary py-3 px-8 rounded-xl font-bold"
              >
                Reload Page
              </button>
              <Link to="/" className="text-primary-500 font-bold hover:underline">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
