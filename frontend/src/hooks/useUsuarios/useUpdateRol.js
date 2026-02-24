import { useState } from "react";
import { updateUserRole } from "../../api/usuarios/usuarios.api";

export function useUpdateRol() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cambiarRol = async (userId, rol) => {
    try {
      setLoading(true);
      setError(null);
      return await updateUserRole(userId, rol);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { cambiarRol, loading, error };
}
