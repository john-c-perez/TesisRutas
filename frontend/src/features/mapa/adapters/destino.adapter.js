/**
 * Convierte un Destino del backend en un POI para el mapa
 * NO inventa campos
 */
export function destinoToMapPOI(destino) {
  if (!destino?.coordenadas) return null;

  const { latitud, longitud } = destino.coordenadas;

  if (latitud == null || longitud == null) return null;

  return {
    id: destino._id || destino.id,
    nombre: destino.nombre,
    position: [latitud, longitud],
    raw: destino,
  };
}
