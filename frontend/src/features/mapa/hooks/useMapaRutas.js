import { useMemo } from "react";
import { useRutas } from "../../../hooks/useRutas/useRutas";
import { rutaToMapRoute } from "../adapters/ruta.adapter";

/**
 * Hook GIS para rutas
 * Convierte rutas del dominio → rutas geográficas
 */
export function useMapaRutas(pois) {
  const {
    rutas,
    loading,
    error,
    fetchRutas,
  } = useRutas();

  /**
   * Mapa rápido POI_ID → POI GIS
   */
  const poisMap = useMemo(() => {
    const map = {};
    pois.forEach(poi => {
      map[poi.id] = poi;
    });
    return map;
  }, [pois]);

  /**
   * Adaptación GIS (DERIVADA)
   */
  const mapRoutes = useMemo(() => {
    return rutas
      .map(ruta => rutaToMapRoute(ruta, poisMap))
      .filter(Boolean);
  }, [rutas, poisMap]);

  return {
    routes: mapRoutes,
    loading,
    error,
    fetchRutas,
  };
}
