import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

// UI guard only. The real enforcement is on the server (requireRole), this just avoids showing the wrong page.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}
