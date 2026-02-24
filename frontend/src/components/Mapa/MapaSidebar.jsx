import { useMemo, useState } from "react";

export default function MapaSidebar({
  pois = [],
  routes = [],
  poiActivo,
  rutaActiva,
  onSelectPoi,
  onSelectRuta,
  onTogglePois,
  onToggleRoutes,
  showPois = true,
  showRoutes = true,
}) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("pois"); // "pois" | "rutas"

  const qNorm = q.trim().toLowerCase();

  const poisFiltrados = useMemo(() => {
    if (!qNorm) return pois;
    return pois.filter((p) => (p.nombre || "").toLowerCase().includes(qNorm));
  }, [pois, qNorm]);

  const rutasFiltradas = useMemo(() => {
    if (!qNorm) return routes;
    return routes.filter((r) => (r.nombre || "").toLowerCase().includes(qNorm));
  }, [routes, qNorm]);

  return (
    <aside className="w-[340px] shrink-0 border-r bg-white">
      {/* Header */}
      <div className="border-b p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Explorar</h2>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTogglePois?.(!showPois)}
            className={`rounded-md px-3 py-1 text-xs font-medium border ${
              showPois
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-700 border-gray-200"
            }`}
          >
            POIs
          </button>

          <button
            type="button"
            onClick={() => onToggleRoutes?.(!showRoutes)}
            className={`rounded-md px-3 py-1 text-xs font-medium border ${
              showRoutes
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-700 border-gray-200"
            }`}
          >
            Rutas
          </button>
        </div>

        {/* Search */}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar..."
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-200"
        />

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("pois")}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold ${
              tab === "pois" ? "bg-gray-100 text-gray-900" : "text-gray-600"
            }`}
          >
            POIs ({poisFiltrados.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("rutas")}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold ${
              tab === "rutas" ? "bg-gray-100 text-gray-900" : "text-gray-600"
            }`}
          >
            Rutas ({rutasFiltradas.length})
          </button>
        </div>
      </div>

      {/* List */}
      <div className="h-[calc(80vh-140px)] overflow-auto p-2">
        {tab === "pois" && (
          <ul className="space-y-1">
            {poisFiltrados.map((poi) => {
              const active = poiActivo?.id === poi.id;
              return (
                <li key={poi.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRuta?.(null);
                      onSelectPoi?.(poi);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left border transition ${
                      active
                        ? "border-blue-600 bg-blue-50"
                        : "border-transparent hover:bg-gray-50"
                    }`}
                  >
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">
                      {poi.nombre}
                    </p>
                    {poi.ubicacion && (
                      <p className="text-xs text-gray-500 line-clamp-2">
                        {poi.ubicacion}
                      </p>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {tab === "rutas" && (
          <ul className="space-y-1">
            {rutasFiltradas.map((ruta) => {
              const active = rutaActiva?.id === ruta.id;
              return (
                <li key={ruta.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPoi?.(null);
                      onSelectRuta?.(ruta);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left border transition ${
                      active
                        ? "border-blue-600 bg-blue-50"
                        : "border-transparent hover:bg-gray-50"
                    }`}
                  >
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">
                      {ruta.nombre}
                    </p>
                    <p className="text-xs text-gray-500">
                      POIs: {ruta.path?.length ?? 0}
                      {ruta.categoria ? ` · ${ruta.categoria}` : ""}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
