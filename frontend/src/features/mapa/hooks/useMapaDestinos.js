import { useMemo } from "react";

export function useMapaDestinos(destinos) {
  const pois = useMemo(() => {
    return destinos
      .filter(
        (d) =>
          d.activo &&
          d.coordenadas?.latitud &&
          d.coordenadas?.longitud
      )
      .map((d) => ({
        id: d.id || d._id,
        nombre: d.nombre,
        position: [
          d.coordenadas.latitud,
          d.coordenadas.longitud,
        ],
      }));
  }, [destinos]);

  return { pois };
}
