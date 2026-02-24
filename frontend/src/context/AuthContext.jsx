import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentUser } from "../api/usuarios/usuarios.api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Bootstrap de sesión:
   * - Si hay token en localStorage
   * - Validar contra /usuarios/me
   * - Sin inventar usuario
   */
  useEffect(() => {
    let mounted = true;

    const bootstrapAuth = async () => {
      const storedToken = localStorage.getItem("token");

      if (!storedToken) {
        if (mounted) setLoading(false);
        return;
      }

      setToken(storedToken);

      try {
        const me = await getCurrentUser();

        if (!mounted) return;

        setUser(me);
        localStorage.setItem("user", JSON.stringify(me));
      } catch (error) {
        // Token inválido / expirado
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (!mounted) return;

        setToken(null);
        setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    bootstrapAuth();

    return () => {
      mounted = false;
    };
  }, []);

  /**
   * Login: contrato definitivo
   */
  const login = ({ token: newToken, user: newUser }) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  };

  /**
   * Logout
   */
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      role: user?.rol ?? null, // visitante | editor | administrador
      isAuthenticated: !!token,
      loading,
      login,
      logout,
    }),
    [token, user, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
