/**
 * Adapta una ruta desde la API real
 * a un modelo frontend normalizado.
 * Fuente ÚNICA de verdad para rutas.
 */
export function adaptRutaFromApi(ruta) {
  if (!ruta) return null;

  return {
    id: ruta.id,
    nombre: ruta.nombre,
    descripcion: ruta.descripcion,
    categoria: ruta.categoria ?? null,

    // POIs ya vienen ordenados desde backend
    puntos: Array.isArray(ruta.pois)
      ? ruta.pois.map((poi) => ({
          nombre: poi.nombre,
          ubicacion: poi.ubicacion,

          // imagen principal (si existe)
          imagen:
            Array.isArray(poi.multimedia) && poi.multimedia.length > 0
              ? poi.multimedia[0].url
              : null,

          // Coordenadas normalizadas para GIS
          position: [
            poi.latitud ?? poi.coordenadas?.latitud,
            poi.longitud ?? poi.coordenadas?.longitud,
          ],

          // raw completo por si alguna vista lo necesita
          raw: poi,
        }))
      : [],
  };
}
