import { useEffect, useState, useCallback } from "react";
import { listUsers } from "../../api/usuarios/usuarios.api";

export function useListUsuarios() {
  const [usuarios, setUsuarios] = useState([]);   // ✅ array desde inicio
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsuarios = useCallback(async () => {
    try {
      setLoading(true);
      const res = await listUsers();
      setUsuarios(res);                            // ✅ usamos usuarios
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  return {
    usuarios,     
    loading,
    error,
    refetch: fetchUsuarios, 
  };
}
