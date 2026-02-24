import { useState, useEffect } from "react";
import { getPois } from "../../api/pois/pois";

export function usePoisDisponibles() {
  const [pois, setPois] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch inicial
  const fetchPois = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPois();
      // Adaptar si es necesario: data.data o solo data
      setPois(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPois();
  }, []);

  // Filtrar POIs que ya estén seleccionados en la ruta
  const getDisponiblesExcluyendo = (idsSeleccionados = []) =>
    pois.filter((poi) => !idsSeleccionados.includes(poi.id || poi._id));

  return {
    pois,
    loading,
    error,
    fetchPois,
    getDisponiblesExcluyendo,
    setPois, // por si quieres manipular el estado desde afuera (drag & drop)
  };
}