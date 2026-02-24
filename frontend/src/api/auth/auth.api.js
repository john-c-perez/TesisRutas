import api from "../axios";

/**
 * Login de usuario
 * @param {{ email: string, password: string }} data
 */
export const loginUser = (data) => {
  return api.post("/auth/login", data);
};

/**
 * Registrar usuario
 * @param {{ nombre: string, email: string, password: string }} data
 */
export const registerUser = (data) => {
  return api.post("/auth/register", data);
};