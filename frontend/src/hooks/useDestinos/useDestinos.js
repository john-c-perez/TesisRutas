import { useState, useCallback } from "react";
import {
  getDestinos,
  createDestino,
  updateDestino,
  toggleDestinoEstado,
  deleteDestino,
} from "../../api/destinos/destinos";

import { adaptDestinoFromApi } from "../../lib/adapters/destinos.adapter";

export function useDestinos() {
  const [destinos, setDestinos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDestinos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDestinos();
      setDestinos(data.map(adaptDestinoFromApi));
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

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

  return {
    destinos,
    loading,
    error,
    fetchDestinos,
    create,
    update,
    toggleEstado,
    remove,
  };
}
