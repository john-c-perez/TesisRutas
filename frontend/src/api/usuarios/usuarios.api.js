import api from "../axios";

export const getMe = () => {
  return api.get("/usuarios/me");
};

export const getCurrentUser = async () => {
  const response = await api.get("/usuarios/me");
  return response.data;
};

// =========================
// GET USER BY ID (Dashboard)
// =========================

export const getUserById = async (userId) => {
  if (!userId) {
    throw new Error("userId es requerido para getUserById");
  }

  const response = await api.get(`/usuarios/porid/${userId}`);
  return response.data;
};

// =========================
// UPDATE USER PROFILE
// =========================
export const updateUser = async (userId, payload) => {
  if (!userId) {
    throw new Error("userId es requerido para actualizar usuario");
  }

  const response = await api.put(
    `/usuarios/actualizar/${userId}`,
    payload
  );

  return response.data;
};

// =========================
// LIST USERS (ADMIN)
// =========================
export const listUsers = async () => {
  const response = await api.get("/usuarios/listar");
  return response.data;
};

// =========================
// UPDATE USER ROLE (ADMIN)
// =========================
export const updateUserRole = async (userId, rol) => {
  if (!userId || !rol) {
    throw new Error("userId y rol son requeridos");
  }

  const response = await api.patch(
    `/usuarios/${userId}/rol`,
    { rol }
  );

  return response.data;
};

// =========================
// DELETE USER (ADMIN)
// =========================
export const deleteUser = async (userId) => {
  if (!userId) {
    throw new Error("userId es requerido para eliminar usuario");
  }

  const response = await api.delete(
    `/usuarios/borrar/${userId}`
  );

  return response.data;
};
