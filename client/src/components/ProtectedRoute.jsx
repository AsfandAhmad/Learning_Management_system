import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath, loginPath } from '../context/authPaths';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, signedOut } = useAuth();
  const location = useLocation();

  if (!user) {
    // After a deliberate logout the next person to log in should not land on this page.
    const state = signedOut ? null : { from: location };
    return <Navigate to={loginPath(allowedRoles[0])} state={state} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  return children;
}
