import { useMemo } from "react";

/**
 * Hook de normalización para rutas recorridas del Dashboard
 *
 * Responsabilidad:
 * - Normalizar rutas_recorridas del usuario
 * - Derivar métricas útiles para UI
 *
 * NO:
 * - No hace fetch
 * - No asume ruta_id
 * - No llama a endpoints
 */
export function useDashboardRutas(rutasRecorridas = []) {
  const rutasNormalizadas = useMemo(() => {
    if (!Array.isArray(rutasRecorridas) || rutasRecorridas.length === 0) {
      return [];
    }

    return rutasRecorridas
      .filter((ruta) => ruta && (ruta.completed_at || ruta.completada === true))
      .map((ruta) => {
      const poiCount = Array.isArray(ruta.poi_ids)
        ? ruta.poi_ids.length
        : Number(ruta.poi_count) || 0;

      const distancia = Number(ruta.distancia) || 0;
      const duracion = Number(ruta.duracion) || 0;

      return {
        id: ruta.ruta_id ?? ruta.id ?? null,
        nombre: ruta.nombre ?? "Ruta completada",
        completedAt: ruta.completed_at ?? null,
        poiCount,
        distancia,                 // metros
        duracion,                  // segundos
        distanciaKm: distancia / 1000,
        duracionMin: duracion / 60,
      };
    });
  }, [rutasRecorridas]);

  return {
    rutas: rutasNormalizadas,
    total: rutasNormalizadas.length,
  };
}
