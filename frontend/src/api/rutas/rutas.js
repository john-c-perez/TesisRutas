import api from "../axios";

/**
 * Listar todas las rutas
 * GET /rutas/
 */
export const getRutas = async () => {
  const response = await api.get("/rutas/");
  return response.data;
};

/**
 * Obtener ruta por ID
 * GET /rutas/{ruta_id}
 */
export const getRutaById = async (rutaId) => {
  const response = await api.get(`/rutas/${rutaId}`);
  return response.data;
};

export const markRouteAsCompleted = async (userId, route) => {
  const response = await api.post(
    `/usuarios/${userId}/rutasRegister`,
    route
  );
  return response.data;
};

// Generar ruta automáticamente desde un POI
export async function generateRouteFromPOI(data) {
  const response = await api.post("/rutas/generar-desde-poi", data);
  return response.data;
}

export const registrarRuta = async (userId, ruta) => {
  return api.post(`/usuarios/${userId}/rutasRegister`, ruta);
};

// Sugerir POIs próximos
export const sugerirPois = async (data) => {
  const response = await api.post("/rutas/sugerencias", data);
  return response.data;
};
