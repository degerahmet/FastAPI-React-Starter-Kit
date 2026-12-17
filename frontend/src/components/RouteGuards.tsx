import { Navigate, Outlet, useLocation } from "react-router";

import { errorMessage } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { ErrorMessage, Loading } from "./Status";

/** Renders child routes only for logged-in users; everyone else goes to /login. */
export function RequireAuth() {
  const { isAuthenticated, userQuery } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (userQuery.isPending) return <Loading label="Loading your account" />;
  if (userQuery.error) {
    return <ErrorMessage message={errorMessage(userQuery.error)} onRetry={userQuery.refetch} />;
  }
  return <Outlet />;
}

/** Login and register pages send logged-in users to the app instead. */
export function GuestOnly() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />;
}
