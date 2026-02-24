/**
 * Adaptador oficial de Destino
 * Backend → Frontend (formato unificado)
 */
export function adaptDestinoFromApi(api) {
  if (!api) return null;

  return {
    // Identidad
    id: api._id,

    // Datos base
    nombre: api.nombre,
    ubicacion: api.ubicacion,
    importancia: api.importancia,
    activo: api.activo,

    // Detalle histórico / descriptivo
    anioConstruccion: api.anio_construccion,
    arquitecto: api.arquitecto,
    areaConstruccion: api.area_construccion,
    funcion: api.funcion,

    // Coordenadas (objeto)
    coordenadas: {
      latitud: api.coordenadas?.latitud ?? null,
      longitud: api.coordenadas?.longitud ?? null,
    },

    // Multimedia (tal cual backend)
    multimedia: api.multimedia ?? [],

    // Fecha
    fechaCreacion: api.fecha_creacion,

    // 🔹 Helpers para el mapa (Leaflet)
    position:
      api.coordenadas?.latitud && api.coordenadas?.longitud
        ? [api.coordenadas.latitud, api.coordenadas.longitud]
        : null,
  };
}
