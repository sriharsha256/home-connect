import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loading } from "./States";

// Pages wrapped in this component need a logged-in user.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading message="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
