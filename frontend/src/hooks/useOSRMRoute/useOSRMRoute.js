import { useEffect, useState } from "react";

export function useOsrmRoute(from, to, options = {}) {
  const { enabled = true, profile = "foot" } = options;

  const [path, setPath] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled || !from || !to) return;
    let cancel = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const url =
          `https://router.project-osrm.org/route/v1/${profile}` +
          `/${from.lng},${from.lat};${to.lng},${to.lat}` +
          `?overview=full&geometries=geojson`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("No se pudo calcular la ruta OSRM");
        const data = await res.json();
        const coords = data?.routes?.[0]?.geometry?.coordinates;
        if (!coords?.length) throw new Error("OSRM no devolvió ruta");

        const latlng = coords.map(([lng, lat]) => [lat, lng]);
        if (!cancel) setPath(latlng);
      } catch (e) {
        if (!cancel) {
          setPath([]);
          setError(e?.message ?? "Error OSRM");
        }
      } finally {
        if (!cancel) setLoading(false);
      }
    }

    load();
    return () => {
      cancel = true;
    };
  }, [
    enabled,
    from?.lat,
    from?.lng,
    to?.lat,
    to?.lng,
    profile,
  ]);

  return { path, loading, error };
}
