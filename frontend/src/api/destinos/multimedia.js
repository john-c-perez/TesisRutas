import api from "../axios";

/**
 * Subir multimedia a un destino
 * @param {string} destinoId
 * @param {File[]} files
 */

// POST /destinos/{id}/multimedia
export async function uploadDestinoMedia(destinoId, files) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const response = await api.post(
    `/destinos/${destinoId}/multimedia`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return response.data;
}

// DELETE /destinos/{id}/multimedia?public_id=xxx
export async function deleteDestinoMedia(destinoId, publicId) {
  const response = await api.delete(
    `/destinos/${destinoId}/multimedia`,
    { params: { public_id: publicId } }
  );

  return response.data;
}
