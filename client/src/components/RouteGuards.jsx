import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

// Pages that need a login. Remembers where the user was going.
export function RequireLogin() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

// Login and register. Someone already logged in is sent onward.
export function GuestOnly() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Navigate to={location.state?.from ?? '/'} replace /> : <Outlet />;
}
