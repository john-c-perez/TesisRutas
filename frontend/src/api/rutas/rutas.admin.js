import api from "../axios";

// =========================
// CREATE ROUTE (ADMIN)
// =========================
export const createRuta = async (data) => {
  const response = await api.post("/rutas/crear", data);
  return response.data;
};

// =========================
// UPDATE ROUTE (ADMIN)
// =========================
export const updateRuta = async (rutaId, data) => {
  const response = await api.put(`/rutas/${rutaId}`, data);
  return response.data;
};

// =========================
// DELETE ROUTE (ADMIN)
// =========================
export const deleteRuta = async (rutaId) => {
  const response = await api.delete(`/rutas/${rutaId}`);
  return response.data;
};
