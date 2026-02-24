import axios from "../axios"; // tu instancia de axios ya configurada

// GET /pois/ -> trae todos los POIs
export async function getPois() {
  const response = await axios.get("/destinos/");
  return response.data.data; // { total, data } o solo array de POIs según tu backend
}


