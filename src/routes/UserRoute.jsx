import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const FullScreenLoader = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
    <div className="flex flex-col items-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      <p className="text-sm text-slate-400">Verifying session...</p>
    </div>
  </div>
);

const UserRoute = () => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/user-login" replace />;
  }

  if (isAdmin()) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};

export default UserRoute;
