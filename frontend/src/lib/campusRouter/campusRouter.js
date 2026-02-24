// src/lib/campusRouter/campusRouter.js

// Distancia Haversine en metros (rápida y suficiente para campus)
export function distMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// Normaliza coords GeoJSON a lista de "lineas", cada línea = array de [lng,lat]
function extractLines(feature) {
  const g = feature?.geometry;
  if (!g) return [];
  if (g.type === "LineString") return [g.coordinates];
  if (g.type === "MultiLineString") return g.coordinates; // array de líneas
  return [];
}

// Filtrado caminable (ajústalo si quieres)
function isWalkable(feature) {
  const h = feature?.properties?.highway;
  if (!h) return false;

  // Bloqueos evidentes
  if (
    h === "motorway" ||
    h === "motorway_link" ||
    h === "trunk" ||
    h === "trunk_link"
  ) return false;

  const foot = feature?.properties?.foot;
  if (foot === "no") return false;

  const access = feature?.properties?.access;
  // En campus a veces "private" existe pero igual caminas; decide según tu caso:
  // Si quieres ser estricto, deja esta línea activa.
  //if (access === "private") return false;

  return true;
}

// Para claves de nodo: redondeo (reduce nodos casi-iguales)
function nodeKey(lat, lng, prec = 6) {
  return `${lat.toFixed(prec)},${lng.toFixed(prec)}`;
}

function parseKey(key) {
  const [lat, lng] = key.split(",").map(Number);
  return { lat, lng };
}
export function buildCampusGraph(geojson, options = {}) {
  const prec = options.precision ?? 6;

  // adjacency: key -> [{to, w}]
  const adj = new Map();
  // guarda coords reales por nodo
  const coords = new Map();

  function ensureNode(k, lat, lng) {
    if (!adj.has(k)) adj.set(k, []);
    if (!coords.has(k)) coords.set(k, { lat, lng });
  }

  const features = geojson?.features ?? [];
  for (const f of features) {
    if (!isWalkable(f)) continue;

    const lines = extractLines(f);
    for (const line of lines) {
      if (!Array.isArray(line) || line.length < 2) continue;

      for (let i = 0; i < line.length - 1; i++) {
        const [lng1, lat1] = line[i];
        const [lng2, lat2] = line[i + 1];

        // Validación básica
        if (
          typeof lat1 !== "number" || typeof lng1 !== "number" ||
          typeof lat2 !== "number" || typeof lng2 !== "number"
        ) continue;

        const k1 = nodeKey(lat1, lng1, prec);
        const k2 = nodeKey(lat2, lng2, prec);

        ensureNode(k1, lat1, lng1);
        ensureNode(k2, lat2, lng2);

        const w = distMeters(lat1, lng1, lat2, lng2);

        // grafo no dirigido (caminar ida/vuelta)
        adj.get(k1).push({ to: k2, w });
        adj.get(k2).push({ to: k1, w });
      }
    }
  }

  return { adj, coords, precision: prec };
}
export function findNearestNode(graph, lat, lng) {
  let best = null;
  let bestD = Infinity;

  for (const [k, c] of graph.coords.entries()) {
    const d = distMeters(lat, lng, c.lat, c.lng);
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }

  return { key: best, distance: bestD };
}

// Priority queue simple (suficiente para campus)
class MinHeap {
  constructor() { this.a = []; }
  push(item) {
    this.a.push(item);
    this._up(this.a.length - 1);
  }
  pop() {
    if (!this.a.length) return null;
    const top = this.a[0];
    const last = this.a.pop();
    if (this.a.length) { this.a[0] = last; this._down(0); }
    return top;
  }
  _up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.a[p].f <= this.a[i].f) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
      i = p;
    }
  }
  _down(i) {
    const n = this.a.length;
    while (true) {
      let m = i;
      const l = i * 2 + 1, r = i * 2 + 2;
      if (l < n && this.a[l].f < this.a[m].f) m = l;
      if (r < n && this.a[r].f < this.a[m].f) m = r;
      if (m === i) break;
      [this.a[m], this.a[i]] = [this.a[i], this.a[m]];
      i = m;
    }
  }
  get size() { return this.a.length; }
}

export function aStar(graph, startKey, goalKey) {
  if (!startKey || !goalKey) return null;
  if (startKey === goalKey) return [startKey];

  const { adj, coords } = graph;
  const goal = coords.get(goalKey);
  if (!goal) return null;

  const open = new MinHeap();
  const cameFrom = new Map();

  const gScore = new Map();
  gScore.set(startKey, 0);

  const h = (k) => {
    const c = coords.get(k);
    if (!c) return Infinity;
    return distMeters(c.lat, c.lng, goal.lat, goal.lng);
  };

  open.push({ key: startKey, f: h(startKey) });

  const visited = new Set();

  while (open.size) {
    const cur = open.pop();
    if (!cur) break;
    const ck = cur.key;

    if (ck === goalKey) {
      // reconstruir path
      const path = [];
      let x = ck;
      while (x) {
        path.push(x);
        x = cameFrom.get(x);
      }
      path.reverse();
      return path;
    }

    if (visited.has(ck)) continue;
    visited.add(ck);

    const neighbors = adj.get(ck) ?? [];
    for (const { to, w } of neighbors) {
      const tentative = (gScore.get(ck) ?? Infinity) + w;
      if (tentative < (gScore.get(to) ?? Infinity)) {
        cameFrom.set(to, ck);
        gScore.set(to, tentative);
        open.push({ key: to, f: tentative + h(to) });
      }
    }
  }

  return null; // sin ruta
}

// Convierte path de keys -> Polyline Leaflet [[lat,lng],...]
export function pathToLatLng(graph, pathKeys) {
  if (!pathKeys?.length) return [];
  return pathKeys
    .map((k) => graph.coords.get(k))
    .filter(Boolean)
    .map((c) => [c.lat, c.lng]);
}