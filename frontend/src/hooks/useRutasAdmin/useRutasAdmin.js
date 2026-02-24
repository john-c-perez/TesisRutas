import { useState } from "react";
import {
  createRuta,
  updateRuta,
  deleteRuta,
} from "../../api/rutas/rutas.admin";

export function useRutasAdmin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // =========================
  // CREATE
  // =========================
  const crearRuta = async (payload) => {
    try {
      setLoading(true);
      setError(null);
      return await createRuta(payload);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // UPDATE
  // =========================
  const editarRuta = async (rutaId, payload) => {
    try {
      setLoading(true);
      setError(null);
      return await updateRuta(rutaId, payload);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // DELETE
  // =========================
  const eliminarRuta = async (rutaId) => {
    try {
      setLoading(true);
      setError(null);
      return await deleteRuta(rutaId);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    crearRuta,
    editarRuta,
    eliminarRuta,
  };
}
