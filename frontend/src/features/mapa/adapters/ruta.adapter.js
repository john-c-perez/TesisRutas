/**
 * Convierte una RutaTuristica del backend en una ruta GIS
 * La geometría se DERIVA desde los POIs
 */
export function rutaToMapRoute(ruta, poisMap) {
  if (!ruta?.puntos || !Array.isArray(ruta.puntos)) return null;

  // Ordenamos los POIs según el backend
  const orderedPOIs = [...ruta.puntos]
    .sort((a, b) => a.order - b.order)
    .map(p => poisMap[p.poi_id])
    .filter(Boolean);

  if (orderedPOIs.length < 2) return null;

  return {
    id: ruta._id || ruta.id,
    nombre: ruta.nombre,
    categoria: ruta.categoria,
    path: orderedPOIs.map(poi => poi.position),
    raw: ruta,
  };
}
