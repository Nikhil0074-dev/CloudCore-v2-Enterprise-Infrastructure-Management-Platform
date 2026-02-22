import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Shows a full-screen spinner while session is being verified */
const AuthLoader = () => (
  <div className="min-h-screen bg-cc-bg flex items-center justify-center">
    <div className="w-10 h-10 border-2 border-cc-accent border-t-transparent rounded-full animate-spin" />
  </div>
);

/** Requires any authenticated user */
export const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location          = useLocation();

  if (loading)  return <AuthLoader />;
  if (!user)    return <Navigate to="/login" state={{ from: location }} replace />;
  return <Outlet />;
};

/** Requires specific role(s) */
export const RoleRoute = ({ roles }) => {
  const { user, loading } = useAuth();
  const location          = useLocation();

  if (loading)                      return <AuthLoader />;
  if (!user)                        return <Navigate to="/login"        state={{ from: location }} replace />;
  if (!roles.includes(user.role))   return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
};
