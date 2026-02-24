import { useState } from "react";
import { updateUser } from "../../api/usuarios/usuarios.api";

export function useUpdateUsuario() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const actualizarUsuario = async (userId, payload) => {
    try {
      setLoading(true);
      setError(null);
      return await updateUser(userId, payload);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { actualizarUsuario, loading, error };
}
