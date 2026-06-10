import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Защищает внутренние страницы: без авторизации — редирект на /login.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
