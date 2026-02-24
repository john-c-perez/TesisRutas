import { useState } from "react";
import { getRutas, getRutaById, generateRouteFromPOI as apiGenerate } from "../../api/rutas/rutas";
import { adaptRutaFromApi } from "../../lib/adapters/rutas.adapter";

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export function useRutas() {
  const [rutas, setRutas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // GET /rutas/
  const fetchRutas = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getRutas();
      setRutas(Array.isArray(data) ? data.map(adaptRutaFromApi) : []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  // GET /rutas/{id}
  const fetchRutaById = async (id) => {
    const data = await getRutaById(id);
    return adaptRutaFromApi(data);
  };

  // POST /rutas/generar-desde-poi
  const generateRouteFromPOI = async (payload) => {
    // contrato backend verificado: { poi_id: string }
    return apiGenerate({ poi_id: payload?.poi_id });
  };

  /* =========================
     COMPLETADAS (frontend local)
     (no lo elimino; no contradice backend)
  ========================= */
  const getCompletedRoutes = () => {
    const user = getUser();
    if (!user?.id) return [];
    return JSON.parse(localStorage.getItem(`completedRoutes-${user.id}`) || "[]");
  };

  const isRouteCompleted = (routeId) => getCompletedRoutes().includes(routeId);

  return {
    rutas,
    loading,
    error,
    fetchRutas,
    fetchRutaById,
    generateRouteFromPOI,
    isRouteCompleted,
  };
}
