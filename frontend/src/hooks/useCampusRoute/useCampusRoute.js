import { useEffect, useState } from "react";
import {
  buildCampusGraph,
  findNearestNode,
  aStar,
  pathToLatLng,
} from "../../lib/campusRouter/campusRouter";

let graphCache = null;
let graphPromise = null;

async function loadCampusGraph() {
  if (graphCache) return graphCache;
  if (graphPromise) return graphPromise;

  graphPromise = (async () => {
    const res = await fetch("/publicuce_walk_network.geojson");
    const geojson = await res.json();
    const g = buildCampusGraph(geojson, { precision: 6 });
    graphCache = g;
    return g;
  })();

  return graphPromise;
}

export function useCampusRoute(from, to, options = {}) {
  const {
    enabled = true,
    waypoints = null,
    connectToWaypoints = true,
    connectMaxDistance = 60,
    fallbackToStraight = true,
  } = options;

  const [graph, setGraph] = useState(null);
  const [loadingNet, setLoadingNet] = useState(false);
  const [error, setError] = useState(null);

  const [path, setPath] = useState([]); // Leaflet positions [[lat,lng],...]

  // 1) cargar red local y construir grafo una sola vez
  useEffect(() => {
    let cancel = false;

    async function load() {
      try {
        setLoadingNet(true);
        const g = await loadCampusGraph();
        if (cancel) return;
        setGraph(g);
      } catch (e) {
        if (!cancel) setError(e?.message ?? "No se pudo cargar la red del campus");
      } finally {
        if (!cancel) setLoadingNet(false);
      }
    }

    load();
    return () => { cancel = true; };
  }, []);

  // 2) calcular ruta en el campus cuando cambie from/to
  useEffect(() => {
    if (!enabled || !graph) return;

    const shouldConnect = (d) =>
      connectToWaypoints && typeof d === "number" && d <= connectMaxDistance;

    if (Array.isArray(waypoints) && waypoints.length >= 2) {
      const fullPath = [];
      for (let i = 0; i < waypoints.length - 1; i++) {
        const a = waypoints[i];
        const b = waypoints[i + 1];
        if (!a || !b) {
          setPath([]);
          return;
        }

        const s = findNearestNode(graph, a.lat, a.lng);
        const g = findNearestNode(graph, b.lat, b.lng);

        if (!s.key || !g.key) {
          if (fallbackToStraight) {
            const segment = [
              [a.lat, a.lng],
              [b.lat, b.lng],
            ];
            if (fullPath.length > 0) {
              fullPath.pop();
            }
            fullPath.push(...segment);
            continue;
          }
          setPath([]);
          return;
        }

        if (fallbackToStraight && (s.distance > connectMaxDistance || g.distance > connectMaxDistance)) {
          const segment = [
            [a.lat, a.lng],
            [b.lat, b.lng],
          ];
          if (fullPath.length > 0) {
            fullPath.pop();
          }
          fullPath.push(...segment);
          continue;
        }

        const keys = aStar(graph, s.key, g.key);
        const latlng = pathToLatLng(graph, keys);
        if (!latlng.length) {
          if (fallbackToStraight) {
            const segment = [
              [a.lat, a.lng],
              [b.lat, b.lng],
            ];
            if (fullPath.length > 0) {
              fullPath.pop();
            }
            fullPath.push(...segment);
            continue;
          }
          setPath([]);
          return;
        }

        const segment = [...latlng];
        if (shouldConnect(s.distance)) {
          segment.unshift([a.lat, a.lng]);
        }
        if (shouldConnect(g.distance)) {
          segment.push([b.lat, b.lng]);
        }

        if (fullPath.length > 0) {
          fullPath.pop(); // evita duplicar el punto de unión
        }
        fullPath.push(...segment);
      }

      setPath(fullPath);
      return;
    }

    if (!from || !to) return;

    const s = findNearestNode(graph, from.lat, from.lng);
    const g = findNearestNode(graph, to.lat, to.lng);

    // Si estás muy lejos de la red, probablemente GPS fuera del campus
    if (!s.key || !g.key) {
      if (fallbackToStraight) {
        setPath([
          [from.lat, from.lng],
          [to.lat, to.lng],
        ]);
        return;
      }
      setPath([]);
      return;
    }

    if (fallbackToStraight && (s.distance > connectMaxDistance || g.distance > connectMaxDistance)) {
      setPath([
        [from.lat, from.lng],
        [to.lat, to.lng],
      ]);
      return;
    }

    const keys = aStar(graph, s.key, g.key);
    const latlng = pathToLatLng(graph, keys);
    if (!latlng.length) {
      if (fallbackToStraight) {
        setPath([
          [from.lat, from.lng],
          [to.lat, to.lng],
        ]);
        return;
      }
      setPath([]);
      return;
    }

    const segment = [...latlng];
    if (shouldConnect(s.distance)) {
      segment.unshift([from.lat, from.lng]);
    }
    if (shouldConnect(g.distance)) {
      segment.push([to.lat, to.lng]);
    }
    setPath(segment);
  }, [
    enabled,
    graph,
    from,
    to,
    waypoints,
    connectToWaypoints,
    connectMaxDistance,
    fallbackToStraight,
  ]);

  return {
    path, // [[lat,lng],...]
    graphReady: !!graph,
    loading: loadingNet,
    error,
    graph,
  };
}
