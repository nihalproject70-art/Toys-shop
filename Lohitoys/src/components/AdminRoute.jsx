import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const AdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();

  // Show spinner while auth state is loading — never redirect prematurely
  if (loading) return <LoadingSpinner />;

  // Not logged in at all → send to login
  if (!user) return <Navigate to="/login" replace />;

  // Logged in but not admin → send to home
  if (!isAdmin) return <Navigate to="/" replace />;

  return children;
};

export default AdminRoute;
