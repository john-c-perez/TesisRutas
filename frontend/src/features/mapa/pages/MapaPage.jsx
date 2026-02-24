import { useEffect, useMemo } from "react";
import { useAuth } from "../../../context/AuthContext";
import MapView from "../../../components/Mapa/MapView";
import { useMapaDestinos } from "../hooks/useMapaDestinos";
import { useDestinosContext } from "../../../context/DestinosContext/useDestinosContext";
import { useRutas } from "../../../hooks/useRutas/useRutas";

export default function MapaPage() {
  const { user } = useAuth();

  const { destinos, loading: loadingDestinos, error: errorDestinos } = useDestinosContext();
  const { pois } = useMapaDestinos(destinos);

  const { rutas, fetchRutas, loading: loadingRutas, error: errorRutas } = useRutas();

  useEffect(() => {
    fetchRutas();
  }, []);

  const routes = useMemo(() => {
    return (rutas || [])
      .map((r) => {
        const path = (r.puntos || [])
          .map((p) => p.position)
          .filter((pos) => Array.isArray(pos) && pos.length === 2);
        if (path.length < 2) return null;
        return { id: r.id, nombre: r.nombre, categoria: r.categoria ?? null, path };
      })
      .filter(Boolean);
  }, [rutas]);

  if (loadingDestinos || loadingRutas) return <p className="p-4">Cargando mapa...</p>;

  if (errorDestinos || errorRutas) {
    return <p className="p-4 text-red-500">Error al cargar información del mapa</p>;
  }

  return (
    <div className="p-4 flex flex-col h-[calc(100vh-120px)]">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mapa Turístico</h1>

        {user?.rol === "administrador" && (
          <span className="text-sm text-gray-500">Modo administrador</span>
        )}
      </header>

      <div className="flex-1 rounded-lg overflow-hidden border">
        <MapView pois={pois} routes={routes} showRoutes={false} />
      </div>
    </div>
  );
}

