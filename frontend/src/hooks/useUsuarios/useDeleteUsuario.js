import { useState } from "react";
import { deleteUser } from "../../api/usuarios/usuarios.api";

export function useDeleteUsuario() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const eliminarUsuario = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      return await deleteUser(userId);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { eliminarUsuario, loading, error };
}
