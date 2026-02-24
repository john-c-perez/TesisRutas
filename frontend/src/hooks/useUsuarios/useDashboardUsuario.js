import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getUserById } from "../../api/usuarios/usuarios.api";

/**
 * Hook de LECTURA para el Dashboard del usuario
 *
 * Responsabilidades:
 * - Cargar el usuario completo desde /usuarios/porid/{id}
 * - Manejar loading y error
 * - Sanitizar datos sensibles (password_hash)
 *
 * NO:
 * - No escribe datos
 * - No modifica AuthContext
 * - No reutiliza hooks de acción
 */
export function useDashboardUsuario() {
  const { user, isAuthenticated } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchUserDashboard = async () => {
      if (!isAuthenticated || !user?.id) {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const fullUser = await getUserById(user.id);

        if (!mounted) return;

        // =========================
        // Sanitización explícita
        // =========================
        const {
          password_hash,
          ...safeUser
        } = fullUser;

        setData(safeUser);
      } catch (err) {
        if (!mounted) return;
        setError(err);
        setData(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchUserDashboard();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated, user?.id]);

  return {
    data,      // usuario completo (sin password_hash)
    loading,   // boolean
    error,     // error crudo (para toast o UI)
  };
}
