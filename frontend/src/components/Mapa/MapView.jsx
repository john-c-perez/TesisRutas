import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useEffect, useMemo, useState } from "react";

/* ===============================
   Fix íconos Leaflet (Vite)
================================ */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ===============================
   Ícono POI
================================ */
const poiIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [22, 36],
  iconAnchor: [11, 36],
  popupAnchor: [0, -36],
});

const poiColors = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#7c3aed",
  "#0ea5e9",
  "#059669",
  "#db2777",
  "#ea580c",
  "#4f46e5",
  "#65a30d",
  "#b91c1c",
];

const getPoiColor = (order) => {
  if (!order) return poiColors[0];
  return poiColors[(order - 1) % poiColors.length];
};

const createNumberedIcon = (order) =>
  L.divIcon({
    className: "poi-number-icon",
    html: `
      <div style="
        width: 28px;
        height: 28px;
        border-radius: 9999px;
        background: ${getPoiColor(order)};
        color: #fff;
        font-weight: 700;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid #fff;
        box-shadow: 0 2px 6px rgba(0,0,0,0.25);
      ">
        ${order}
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

/* ===============================
   Ícono Usuario (GPS)
================================ */
const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/4874/4874762.png",
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const enablePopupScroll = (popup) => {
  const node = popup?._contentNode || popup?.getElement?.();
  if (!node) return;
  node.style.overscrollBehavior = "contain";
  node.style.pointerEvents = "auto";
  L.DomEvent.disableScrollPropagation(node);
  L.DomEvent.disableClickPropagation(node);
  L.DomEvent.on(node, "wheel", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "mousewheel", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "mousedown", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "mousemove", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "mouseup", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "dblclick", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "contextmenu", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "touchstart", L.DomEvent.stopPropagation);
  L.DomEvent.on(node, "touchmove", L.DomEvent.stopPropagation);
};

/* ===============================
   Map utilities
================================ */
function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 15);
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [30, 30] });
  }, [points, map]);
  return null;
}

function FocusSelection({ poiActivo, rutaActiva }) {
  const map = useMap();
  useEffect(() => {
    if (rutaActiva?.path?.length > 0) {
      const bounds = L.latLngBounds(rutaActiva.path);
      map.fitBounds(bounds, { padding: [40, 40] });
      return;
    }
    if (poiActivo?.position) {
      map.flyTo(poiActivo.position, 16, { duration: 0.75 });
    }
  }, [poiActivo, rutaActiva, map]);
  return null;
}
function TrackUserInteraction({ onInteract }) {
  useMapEvents({
    dragstart: onInteract,
    zoomstart: onInteract,
    touchstart: onInteract,
  });
  return null;
}

function PoiDetailContent({ poi, isVideo, openViewer }) {
  return (
    <div className="min-w-[220px] max-w-[280px] max-h-[45vh] overflow-y-auto pr-1">
      <h3 className="font-semibold">{poi.nombre}</h3>
      {poi.ubicacion && (
        <p className="text-xs text-muted-foreground">{poi.ubicacion}</p>
      )}

      {Array.isArray(poi.multimedia) && poi.multimedia.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-1">
          {poi.multimedia.slice(0, 6).map((m, idx) => (
            <button
              key={`${poi.id}-img-${idx}`}
              type="button"
              className="h-14 w-full rounded overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary"
              onClick={() => openViewer(poi, poi.multimedia, idx)}
              aria-label={`Abrir multimedia ${idx + 1} de ${poi.nombre}`}
            >
              {isVideo(m) ? (
                <video
                  src={m.url}
                  className="h-14 w-full object-cover"
                  muted
                />
              ) : (
                <img
                  src={m.url}
                  alt={poi.nombre}
                  className="h-14 w-full object-cover"
                  loading="lazy"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {poi.raw?.funcion && (
        <p className="mt-2 text-xs">
          <span className="font-semibold">Funci?n: </span>
          {poi.raw.funcion}
        </p>
      )}

      {poi.raw?.importancia && (
        <p className="text-xs">
          <span className="font-semibold">Importancia: </span>
          {poi.raw.importancia}
        </p>
      )}
    </div>
  );
}

/* ===============================
   MapView
================================ */
export default function MapView({
  pois = [],
  routes = [],
  poiActivo,
  rutaActiva,
  userLocation,
  showPois = true,
  showRoutes = true,
  onSelectPoi,
  onMediaOpen,
  onMediaClose,
}) {
  const centroFallback = [-0.180653, -78.467834]; // Quito / UCE
  const [viewer, setViewer] = useState({
    open: false,
    items: [],
    index: 0,
    title: "",
  });
  const [isMobile, setIsMobile] = useState(false);
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [userInteracted, setUserInteracted] = useState(false);

  const isVideo = (item) => {
    if (!item?.url) return false;
    if (item.tipo === "video") return true;
    const url = item.url.toLowerCase();
    return url.endsWith(".mp4") || url.endsWith(".webm") || url.endsWith(".ogg");
  };

  const openViewer = (poi, items, index) => {
    setViewer({
      open: true,
      items,
      index,
      title: poi?.nombre ?? "Multimedia",
    });
    onMediaOpen?.({ isVideo: isVideo(items?.[index]), poi, index });
  };

  const closeViewer = () => {
    onMediaClose?.({ isVideo: isVideo(viewer.items?.[viewer.index]) });
    setViewer({ open: false, items: [], index: 0, title: "" });
  };

  const nextMedia = () => {
    setViewer((v) => {
      const nextIndex = (v.index + 1) % v.items.length;
      onMediaOpen?.({ isVideo: isVideo(v.items?.[nextIndex]), index: nextIndex });
      return {
        ...v,
        index: nextIndex,
      };
    });
  };

  const prevMedia = () => {
    setViewer((v) => {
      const nextIndex = (v.index - 1 + v.items.length) % v.items.length;
      onMediaOpen?.({ isVideo: isVideo(v.items?.[nextIndex]), index: nextIndex });
      return {
        ...v,
        index: nextIndex,
      };
    });
  };

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const onUserInteract = () => {
    setUserInteracted(true);
  };

  // Extraemos todos los puntos para FitBounds
  const pointsForDefaultFit = useMemo(() => {
    const pts = [];
    if (showPois) pts.push(...pois.map((p) => p.position));
    if (showRoutes) pts.push(...routes.flatMap((r) => r?.path ?? []));
    if (userLocation) pts.push([userLocation.lat, userLocation.lng]);
    return pts.filter(Boolean);
  }, [pois, routes, showPois, showRoutes, userLocation]);

  return (
    <div className="h-full w-full">
      <MapContainer
        center={pointsForDefaultFit[0] || centroFallback}
        zoom={14}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <TrackUserInteraction onInteract={onUserInteract} />

        {/* Fit inicial solo si no hay selecci?n y el usuario no ha movido el mapa */}
        {!userInteracted && !poiActivo && !rutaActiva && (
          <FitBounds points={pointsForDefaultFit} />
        )}

        {/* Enfocar selecci?n */}
        {!userInteracted && (
          <FocusSelection poiActivo={poiActivo} rutaActiva={rutaActiva} />
        )}



        {/* ===============================
            RUTAS (base / rejoin / nav)
        =============================== */}
        {showRoutes &&
          routes?.map((r) => (
            <Polyline
              key={r.id}
              positions={r.path}
              pathOptions={{
                color:
                  r.id === "base" ? "#2563eb" :
                  r.id?.startsWith("gps") ? "#ef4444" :
                  r.id === "rejoin" ? "#f59e0b" :
                  r.id === "nav" ? "#16a34a" :
                  "#16a34a",
                weight: r.id === "rejoin" ? 4 : 5,
                opacity: 0.9,
                dashArray: r.id === "rejoin" ? "8,8" : undefined,
              }}
            />
          ))}

        {/* ===============================
            POIs
        =============================== */}
        {showPois &&
          pois.map((poi) => (
            <Marker
              key={poi.id}
              position={poi.position}
              icon={poi.order ? createNumberedIcon(poi.order) : poiIcon}
              eventHandlers={{
                click: () => {
                  if (isMobile) {
                    setSelectedPoi(poi);
                  } else if (onSelectPoi) {
                    onSelectPoi(poi);
                  }
                },
              }}
            >
              {!isMobile && (
                <Popup
                  eventHandlers={{
                    add: (e) => enablePopupScroll(e.target),
                  }}
                >
                  <div className="text-sm font-semibold">{poi.nombre}</div>
                </Popup>
              )}
            </Marker>
          ))}


        {/* ===============================
            USUARIO
        =============================== */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={userIcon}
            zIndexOffset={1000}
          >
            <Popup>
              <div>
                <p>Tu ubicación actual</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>


      {isMobile && selectedPoi && (
        <div className="fixed inset-0 z-[998] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-lg shadow-xl">
            <div className="p-3 border-b flex items-center justify-between">
              <div className="font-semibold">{selectedPoi.nombre}</div>
              <button
                type="button"
                className="text-2xl leading-none"
                onClick={() => setSelectedPoi(null)}
                aria-label="Cerrar"
              >
                x
              </button>
            </div>
            <div className="p-3 max-h-[60vh] overflow-y-auto">
              {selectedPoi.ubicacion && (
                <p className="text-xs text-muted-foreground">{selectedPoi.ubicacion}</p>
              )}

              {Array.isArray(selectedPoi.multimedia) && selectedPoi.multimedia.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {selectedPoi.multimedia.slice(0, 6).map((m, idx) => (
                    <button
                      key={`${selectedPoi.id}-img-${idx}`}
                      type="button"
                      className="h-16 w-full rounded overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary"
                      onClick={() => openViewer(selectedPoi, selectedPoi.multimedia, idx)}
                      aria-label={`Abrir multimedia ${idx + 1} de ${selectedPoi.nombre}`}
                    >
                      {isVideo(m) ? (
                        <video
                          src={m.url}
                          className="h-16 w-full object-cover"
                          muted
                        />
                      ) : (
                        <img
                          src={m.url}
                          alt={selectedPoi.nombre}
                          className="h-16 w-full object-cover"
                          loading="lazy"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}

              {selectedPoi.raw?.funcion && (
                <p className="mt-2 text-xs">
                  <span className="font-semibold">Función: </span>
                  {selectedPoi.raw.funcion}
                </p>
              )}

              {selectedPoi.raw?.importancia && (
                <p className="text-xs">
                  <span className="font-semibold">Importancia: </span>
                  {selectedPoi.raw.importancia}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {viewer.open && (
        <div className="fixed inset-0 z-[999] bg-black/80 flex items-center justify-center p-4">
          <button
            onClick={closeViewer}
            className="absolute top-4 right-4 text-white text-3xl"
            aria-label="Cerrar"
          >
            ×
          </button>

          {viewer.items.length > 1 && (
            <>
              <button
                onClick={prevMedia}
                className="absolute left-2 sm:left-4 text-white text-4xl"
                aria-label="Anterior"
              >
                ‹
              </button>
              <button
                onClick={nextMedia}
                className="absolute right-2 sm:right-4 text-white text-4xl"
                aria-label="Siguiente"
              >
                ›
              </button>
            </>
          )}

          <div className="w-full max-w-5xl">
            <div className="text-white mb-2 text-center text-sm">{viewer.title}</div>
            {isVideo(viewer.items[viewer.index]) ? (
              <video
                src={viewer.items[viewer.index].url}
                controls
                autoPlay
                className="w-full max-h-[80vh]"
              />
            ) : (
              <img
                src={viewer.items[viewer.index].url}
                alt={viewer.title}
                className="w-full max-h-[80vh] object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
