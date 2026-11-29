import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AtelierLoader from './AtelierLoader';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, token, hydrating, loggedOut } = useSelector((state) => state.auth);
  const location = useLocation();

  if (hydrating) {
    return <AtelierLoader label="Verifying session" minHeight="min-h-[60vh]" />;
  }

  if (!token || !user) {
    if (loggedOut) {
      return <Navigate to="/" replace />;
    }
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/account" replace />;
  }

  return children;
};

export default ProtectedRoute;
