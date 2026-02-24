import api from "../axios";

// =========================
// ADD FAVORITE POI
// =========================
export const addFavoritePOI = async (userId, poiId) => {
  await api.post(`/usuarios/${userId}/favoritosPOI`, null, {
    params: { poi_id: poiId },
  });
};

// =========================
// REMOVE FAVORITE POI
// =========================
export const removeFavoritePOI = async (userId, poiId) => {
  await api.delete(`/usuarios/${userId}/favoritosPOI/${poiId}`);
};
