export function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // radio Tierra en metros
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export function getPathDistanceMeters(path = []) {
  if (!Array.isArray(path) || path.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const [latA, lngA] = path[i - 1];
    const [latB, lngB] = path[i];
    if (
      typeof latA !== "number" ||
      typeof lngA !== "number" ||
      typeof latB !== "number" ||
      typeof lngB !== "number"
    ) {
      continue;
    }
    total += getDistanceMeters(latA, lngA, latB, lngB);
  }
  return total;
}
