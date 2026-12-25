import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { afterLoginPath } from '../context/authPaths';

/**
 * Login and registration pages. Once `login()` stores a session, this sends the user back to
 * `location.state.from` or to their dashboard, so those pages do not navigate themselves.
 */
export default function GuestRoute() {
  const { user } = useAuth();
  const { state } = useLocation();

  return user ? <Navigate to={afterLoginPath(user.role, state?.from)} replace /> : <Outlet />;
}
