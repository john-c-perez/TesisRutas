import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Guard de rutas basado en:
 * - Sesión (JWT válido)
 * - Rol REAL del backend
 *
 * Props:
 * - allowedRoles?: string[]  // ej: ["editor", "administrador"]
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // Mientras se valida la sesión (/usuarios/me)
  if (loading) {
    return null; // o un loader si ya tienes uno
  }

  // No autenticado
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Rol no permitido
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.rol)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
