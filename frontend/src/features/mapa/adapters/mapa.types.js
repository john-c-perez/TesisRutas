/**
 * POI interno para el mapa
 * Representa un Destino geográfico listo para Leaflet
 */
export type MapPOI = {
  id: string;
  nombre: string;
  position: [number, number]; // [lat, lng]
  raw: any; // objeto original del backend (debug / extensibilidad)
};

/**
 * Ruta interna para el mapa
 * La geometría se deriva de POIs
 */
export type MapRoute = {
  id: string;
  nombre: string;
  categoria: string;
  path: [number, number][]; // polyline
  raw: any; // ruta original del backend
};
