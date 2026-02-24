import { useEffect, useRef, useState } from "react";

export function useOSRMMultiPointRoute(points, options = {}) {
  const { enabled = true, profile = "walking" } = options;

  const cacheRef = useRef(new Map());
  const [routeGeoJSON, setRouteGeoJSON] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled || !points || points.length < 2) return;

    const key =
      points
        .map(p => `${p.lat},${p.lng}`)
        .join("|") + "_" + profile;

    if (cacheRef.current.has(key)) {
      setRouteGeoJSON(cacheRef.current.get(key));
      return;
    }

    const fetchRoute = async () => {
      try {
        setLoading(true);
        setError(null);

        const coords = points
          .map(p => `${p.lng},${p.lat}`)
          .join(";");

        const url = `https://router.project-osrm.org/route/v1/${profile}/${coords}?overview=full&geometries=geojson`;

        const res = await fetch(url);
        const data = await res.json();

        if (!data.routes?.length) throw new Error("Ruta no encontrada");

        const geojson = {
          type: "Feature",
          properties: { type: "base" },
          geometry: data.routes[0].geometry,
        };

        cacheRef.current.set(key, geojson);
        setRouteGeoJSON(geojson);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoute();
  }, [points, enabled, profile]);

  return { routeGeoJSON, loading, error };
}