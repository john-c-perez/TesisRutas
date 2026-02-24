import { useMemo } from "react";

export function useMapaData({ destinos = [], ruta = null }) {
  const routes = useMemo(() => {
    if (ruta?.id) {
      const path = Array.isArray(ruta?.pois)
        ? ruta.pois
            .map((p) => {
              const lat = Number(p.latitud ?? p.coordenadas?.latitud);
              const lng = Number(p.longitud ?? p.coordenadas?.longitud);
              if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
              return [lat, lng];
            })
            .filter(Boolean)
        : [];

      return [
        {
          id: ruta.id,
          nombre: ruta.nombre,
          categoria: ruta.categoria ?? null,
          path,
        },
      ];
    }

    // Mapa general lo vemos en fase 4 o cuando lo uses real
    return [];
  }, [ruta?.id, ruta?.pois]);

  return { routes };
}

