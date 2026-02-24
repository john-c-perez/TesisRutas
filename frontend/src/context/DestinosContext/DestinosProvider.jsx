import { useCallback, useEffect, useState } from "react";
import { DestinosContext } from "./DestinosContext";

import {
  getDestinos,
  createDestino,
  updateDestino,
  toggleDestinoEstado,
  deleteDestino,
} from "../../api/destinos/destinos";

import { adaptDestinoFromApi } from "../../lib/adapters/destinos.adapter";

export default function DestinosProvider({ children }) {
  const [destinos, setDestinos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔒 MEMOIZADO → clave para evitar loops
  const fetchDestinos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDestinos();
      setDestinos(data.map(adaptDestinoFromApi));
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDestinos();
  }, [fetchDestinos]);

  const create = async (payload) => {
    await createDestino(payload);
    await fetchDestinos();
  };

  const update = async (id, payload) => {
    await updateDestino(id, payload);
    await fetchDestinos();
  };

  const toggleEstado = async (id) => {
    await toggleDestinoEstado(id);
    await fetchDestinos();
  };

  const remove = async (id) => {
    await deleteDestino(id);
    await fetchDestinos();
  };

  return (
    <DestinosContext.Provider
      value={{
        destinos,
        loading,
        error,
        fetchDestinos,
        create,
        update,
        toggleEstado,
        remove,
      }}
    >
      {children}
    </DestinosContext.Provider>
  );
}
