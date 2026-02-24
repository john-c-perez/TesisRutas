import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* Fix iconos Leaflet (Vite) */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function MapaBase({ rutas }) {
  // Centro inicial UCE (hardcode SOLO para init)
  const center = [-0.201, -78.502];

  // Aplanamos POIs de todas las rutas
  const pois = rutas.flatMap((ruta) => ruta.pois);

  return (
    <MapContainer
      center={center}
      zoom={17}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {pois.map((poi) => (
        <Marker
          key={poi.id}
          position={[poi.lat, poi.lng]}
        >
          <Popup>
            <strong>{poi.nombre}</strong>
            <br />
            {poi.ubicacion}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
