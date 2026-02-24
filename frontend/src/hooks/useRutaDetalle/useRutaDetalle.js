import { useState } from "react";
import { getRutaById } from "../../api/rutas/rutas";
import { adaptRutaFromApi } from "../../lib/adapters/rutas.adapter";

export function useRutaDetalle() {
  const [ruta, setRuta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRutaDetalle = async (id) => {
    try {
      setLoading(true);
      setError(null);

      const data = await getRutaById(id);
      const adapted = adaptRutaFromApi(data);

      setRuta(adapted);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    ruta,
    loading,
    error,
    fetchRutaDetalle,
  };
}
