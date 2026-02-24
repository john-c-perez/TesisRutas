import axios from "../axios";

// GET /destinos/
export async function getDestinos() {
  const response = await axios.get("/destinos/");
  return response.data.data; // { total, data }
}

// PUT /destinos/{id}
export async function updateDestino(id, payload) {
  const response = await axios.put(`/destinos/${id}`, payload);
  return response.data;
}

// PUT /destinos/estado/{id}
export async function toggleDestinoEstado(id) {
  const response = await axios.put(`/destinos/estado/${id}`);
  return response.data;
}

// POST /destinos/
export async function createDestino(payload) {
  const response = await axios.post("/destinos/", payload);
  return response.data;
}

// DELETE /destinos/{id}/force
export async function deleteDestino(id) {
  const response = await axios.delete(`/destinos/${id}/force`);
  return response.data;
}

// POST /destinos/{id}/multimedia
export async function uploadDestinoMedia(id, files) {
  const formData = new FormData();
  files.forEach(f => formData.append("files", f));

  const response = await axios.post(
    `/destinos/${id}/multimedia`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return response.data;
}

// DELETE multimedia
export async function deleteDestinoMedia(id, publicId) {
  const response = await axios.delete(
    `/destinos/${id}/multimedia`,
    { params: { public_id: publicId } }
  );
  return response.data;
}
