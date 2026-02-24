
import { useMemo } from "react";
import { useDestinos } from "../useDestinos/useDestinos";

/**
 * Hook de composición para el Dashboard
 *
 * Responsabilidad:
 * - Resolver listas de poi_id (favoritos / visitados)
 * - Devolver destinos completos desde el catálogo
 *
 * NO:
 * - No hace fetch propio
 * - No maneja loading/error (delegado a useDestinos)
 * - No modifica datos
 */
export function useDashboardPOIs(poiIds = []) {
  const { destinos, loading, error } = useDestinos();

  const resolvedPOIs = useMemo(() => {
    if (!Array.isArray(poiIds) || poiIds.length === 0) {
      return [];
    }

    if (!Array.isArray(destinos) || destinos.length === 0) {
      return [];
    }

    // Resolver por contrato público: destino.id
    return destinos.filter((destino) =>
      poiIds.includes(destino.id)
    );
  }, [poiIds, destinos]);

  return {
    pois: resolvedPOIs, // destinos completos
    loading,            // loading del catálogo
    error,              // error del catálogo
  };
}