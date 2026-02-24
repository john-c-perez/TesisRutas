import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Map, MapPin, CheckCircle, Route } from "lucide-react";

import { getRutaById, registrarRuta } from "../../../api/rutas/rutas";
import { adaptRutaFromApi } from "../../../lib/adapters/rutas.adapter";
import MapView from "../../../components/Mapa/MapView";

import { useUserLocation } from "../../../hooks/useUserLocation/useUserLocation";
import { getDistanceMeters, getPathDistanceMeters } from "../../../lib/geo/distance";
import { AlertTriangle, Navigation } from "lucide-react";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import * as turf from "@turf/turf";
import { useCampusRoute } from "../../../hooks/useCampusRoute/useCampusRoute";
import { useOsrmRoute } from "../../../hooks/useOSRMRoute/useOSRMRoute";
import { findNearestNode } from "../../../lib/campusRouter/campusRouter";

const poiColors = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#7c3aed",
  "#0ea5e9",
  "#059669",
  "#db2777",
  "#ea580c",
  "#4f46e5",
  "#65a30d",
  "#b91c1c",
];

const getPoiColor = (order) => {
  if (!order) return poiColors[0];
  return poiColors[(order - 1) % poiColors.length];
};

export default function RutaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ruta, setRuta] = useState(null);
  const { position, loading, error: gpsError } = useUserLocation();
  const [loadError, setLoadError] = useState(null);

  const [completada, setCompletada] = useState(false);
  const [registrando, setRegistrando] = useState(false);
  const [selectedPoi, setSelectedPoi] = useState(null);
  const [routeStarted, setRouteStarted] = useState(false);

  const [distanceToStart, setDistanceToStart] = useState(null);
  const [canStartRoute, setCanStartRoute] = useState(false);
  const [enInicioRuta, setEnInicioRuta] = useState(false);
  const [profile, setProfile] = useState("walking");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioPreference, setAudioPreference] = useState(null);
  const [audioLang, setAudioLang] = useState("es");
  const [audioRate, setAudioRate] = useState(1);
  const [showAudioPrompt, setShowAudioPrompt] = useState(false);
  const [pendingPoiIndex, setPendingPoiIndex] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [speechInProgress, setSpeechInProgress] = useState(false);
  const [deferCompleteModal, setDeferCompleteModal] = useState(false);
  const [viewer, setViewer] = useState({
    open: false,
    items: [],
    index: 0,
    title: "",
  });

  const voicesRef = useRef([]);
  const ttsQueueRef = useRef([]);
  const ttsIndexRef = useRef(0);
  const ttsPausedByVideoRef = useRef(false);
  const lastAnnouncedRef = useRef(null);

  const isVideo = (item) => {
    if (!item?.url) return false;
    if (item.tipo === "video") return true;
    const url = item.url.toLowerCase();
    return url.endsWith(".mp4") || url.endsWith(".webm") || url.endsWith(".ogg");
  };

  const stopSpeech = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    ttsQueueRef.current = [];
    ttsIndexRef.current = 0;
    ttsPausedByVideoRef.current = false;
    setSpeechInProgress(false);
    setDeferCompleteModal(false);
  };

  const pauseSpeechForVideo = () => {
    if (!audioEnabled) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    if (synth.speaking && !synth.paused) {
      synth.pause();
      ttsPausedByVideoRef.current = true;
    }
  };

  const resumeSpeechAfterVideo = () => {
    if (!audioEnabled) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    if (ttsPausedByVideoRef.current && synth.paused) {
      synth.resume();
    }
    ttsPausedByVideoRef.current = false;
  };

  const openViewer = (poi, items, index) => {
    setViewer({
      open: true,
      items,
      index,
      title: poi?.nombre ?? "Multimedia",
    });
    if (isVideo(items?.[index])) {
      pauseSpeechForVideo();
    } else {
      resumeSpeechAfterVideo();
    }
  };

  const closeViewer = () => {
    resumeSpeechAfterVideo();
    setViewer({ open: false, items: [], index: 0, title: "" });
  };

  const nextMedia = () => {
    setViewer((v) => {
      const nextIndex = (v.index + 1) % v.items.length;
      if (isVideo(v.items?.[nextIndex])) {
        pauseSpeechForVideo();
      } else {
        resumeSpeechAfterVideo();
      }
      return {
        ...v,
        index: nextIndex,
      };
    });
  };

  const prevMedia = () => {
    setViewer((v) => {
      const nextIndex = (v.index - 1 + v.items.length) % v.items.length;
      if (isVideo(v.items?.[nextIndex])) {
        pauseSpeechForVideo();
      } else {
        resumeSpeechAfterVideo();
      }
      return {
        ...v,
        index: nextIndex,
      };
    });
  };

  const handleMediaOpen = ({ isVideo: mediaIsVideo } = {}) => {
    if (mediaIsVideo) {
      pauseSpeechForVideo();
    } else {
      resumeSpeechAfterVideo();
    }
  };

  const handleMediaClose = ({ isVideo: mediaIsVideo } = {}) => {
    if (mediaIsVideo) {
      resumeSpeechAfterVideo();
    }
  };


  // Radio permitido para iniciar (en metros)
  const START_RADIUS_METERS = 4;
  const OFF_ROUTE_METERS = 4;
  const POI_RADIUS_METERS = 4;

  // Índice del POI actual (progreso)
  const [poiActualIndex, setPoiActualIndex] = useState(0);

  // POIs completados (solo UI)
  const [poisCompletados, setPoisCompletados] = useState([]);

  useEffect(() => {
    if (!routeStarted) {
      setPoisCompletados([]);
      setPoiActualIndex(0);
      lastAnnouncedRef.current = null;
      setPendingPoiIndex(null);
    }
  }, [routeStarted]);



  /*
  const shouldRecalculate = useMemo(() => {
    if (!navigationRoute || !position) return true;

    const lastPoint =
      navigationRoute.geometry.coordinates.at(-1);

    if (!lastPoint) return true;

    const dist = getDistanceMeters(
      position.lat,
      position.lng,
      lastPoint[1], // lat
      lastPoint[0]  // lng
    );

    return dist > RECALC_DISTANCE;
  }, [navigationRoute, position]); */

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      voicesRef.current = synth.getVoices();
    };
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => synth.removeEventListener("voiceschanged", loadVoices);
  }, []);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    const loadRuta = async () => {
      try {
        const data = await getRutaById(id);
        const adapted = adaptRutaFromApi(data);
        setRuta(adapted);
      } catch {
        setLoadError("No se pudo cargar la ruta");
      }
    };

    loadRuta();
  }, [id]);

  useEffect(() => {
    if (!ruta || !position || !ruta.puntos?.length) return;

    const startPoi = ruta.puntos[0];

    const [poiLat, poiLng] = startPoi.position || [];
    if (!poiLat || !poiLng) return;

    const distance = getDistanceMeters(
      position.lat,
      position.lng,
      poiLat,
      poiLng
    );

    setDistanceToStart(distance);
    setCanStartRoute(distance <= START_RADIUS_METERS);
  }, [ruta, position]);

  useEffect(() => {
    if (!routeStarted) {
      setEnInicioRuta(false);
      return;
    }
    if (!position || !ruta?.puntos?.length) return;

    const inicio = ruta.puntos[0]?.position;
    if (!inicio) return;

    const distancia = getDistanceMeters(
      position.lat,
      position.lng,
      inicio[0],
      inicio[1]
    );

    setEnInicioRuta(distancia <= 25);
  }, [position, ruta, routeStarted]);


  
  const mapaPois = useMemo(() => {
    // Leaflet/MapView necesita id + position.
    // Backend NO entrega poi_id; generamos id SOLO para UI (no se envía al backend).
    return (ruta?.puntos || [])
      .map((p, idx) => ({
        id: `${ruta?.id || "ruta"}-poi-${idx}`,
        nombre: p.nombre,
        ubicacion: p.ubicacion,
        order: idx + 1,
        position: p.position,
        multimedia: p.raw?.multimedia,
        raw: p.raw,
      }))
      .filter((p) => Array.isArray(p.position) && p.position.length === 2);
  }, [ruta?.id, ruta?.puntos]);

useEffect(() => {
    if (!routeStarted) return;
    if (!position || !mapaPois.length) return;

    const currentIdx = poisCompletados.length;
    if (currentIdx >= mapaPois.length) return;
    const poiActual = mapaPois[currentIdx];
    if (!poiActual?.position) return;

    const distancia = getDistanceMeters(
      position.lat,
      position.lng,
      poiActual.position[0],
      poiActual.position[1]
    );

    if (distancia <= POI_RADIUS_METERS) {
      setPoisCompletados((prev) =>
        prev.includes(currentIdx) ? prev : [...prev, currentIdx]
      );
      if (currentIdx < mapaPois.length - 1) {
        setPoiActualIndex(currentIdx + 1);
      }
    }
  }, [position, mapaPois, poisCompletados, POI_RADIUS_METERS, routeStarted]);

  const getVoiceForLang = () => {
    const voices = voicesRef.current;
    if (!Array.isArray(voices) || voices.length === 0) return null;
    const prefix = audioLang === "es" ? "es" : "en";
    return voices.find((v) => v.lang?.toLowerCase().startsWith(prefix)) || voices[0];
  };

  const speakSequence = (texts) => {
    if (!audioEnabled) return;
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    setSpeechInProgress(true);
    ttsQueueRef.current = texts.filter(Boolean);
    ttsIndexRef.current = 0;
    ttsPausedByVideoRef.current = false;

    const speakNext = () => {
      const queue = ttsQueueRef.current;
      const idx = ttsIndexRef.current;
      if (!queue.length || idx >= queue.length) return;
      const utter = new SpeechSynthesisUtterance(queue[idx]);
      const voice = getVoiceForLang();
      if (voice) utter.voice = voice;
      utter.lang = voice?.lang || (audioLang === "es" ? "es-ES" : "en-US");
      utter.rate = Number(audioRate) || 1;
      utter.onend = () => {
        ttsIndexRef.current += 1;
        if (ttsIndexRef.current >= ttsQueueRef.current.length) {
          setSpeechInProgress(false);
          if (deferCompleteModal) {
            setShowCompleteModal(true);
            setDeferCompleteModal(false);
          }
          return;
        }
        speakNext();
      };
      utter.onerror = () => {
        ttsIndexRef.current += 1;
        if (ttsIndexRef.current >= ttsQueueRef.current.length) {
          setSpeechInProgress(false);
          if (deferCompleteModal) {
            setShowCompleteModal(true);
            setDeferCompleteModal(false);
          }
          return;
        }
        speakNext();
      };
      synth.speak(utter);
    };

    speakNext();
  };

  const buildPoiNarration = (idx) => {
    const poi = mapaPois[idx];
    if (!poi) return [];
    const isLast = idx === mapaPois.length - 1;
    const nextPoi = mapaPois[idx + 1];
    const lines = [];

    lines.push(`Bienvenido estas en ${poi.nombre}.`);
    lines.push("Por favor da click en la galeria para ver imagenes o videos ilustrativos.");
    if (poi.ubicacion) lines.push(`Ubicacion: ${poi.ubicacion}.`);
    if (poi.raw?.funcion) lines.push(`Funcion: ${poi.raw.funcion}.`);
    if (poi.raw?.importancia) lines.push(`Importancia: ${poi.raw.importancia}.`);

    if (isLast) {
      lines.push(
        "Felicidades has completado tu ruta con exito por favor marca como ruta completada y si quieres seguir explorando da click en aceptar de lo contrario selecciona finalizar ruta."
      );
    } else if (nextPoi?.nombre) {
      lines.push(`Por favor dirigete al siguiente punto que es ${nextPoi.nombre}.`);
    }

    return lines;
  };

  const speakPoiByIndex = (idx) => {
    const lines = buildPoiNarration(idx);
    if (lines.length === 0) return;
    speakSequence(lines);
  };

  const rutaPoiIds = useMemo(() => {
    return (ruta?.puntos || [])
      .map((p) => p?.raw?.id ?? p?.raw?._id ?? p?.id)
      .filter(Boolean);
  }, [ruta?.puntos]);


  const points = useMemo(() => {
    return mapaPois.map((p) => ({
      lat: p.position[0],
      lng: p.position[1],
    }));
  }, [mapaPois]);

  const {
    path: baseCampusPath,
    loading: baseCampusLoading,
    error: baseCampusError,
    graph: campusGraph,
  } = useCampusRoute(null, null, {
    enabled: points.length >= 2,
    waypoints: points,
    connectToWaypoints: true,
    connectMaxDistance: 40,
    fallbackToStraight: true,
  });


  const targetPoi = useMemo(() => {
    if (!mapaPois.length) return null;
    const p = mapaPois[poiActualIndex];
    if (!p?.position) return null;
    return { lat: p.position[0], lng: p.position[1] };
  }, [mapaPois, poiActualIndex]);

  const distanceToTarget = useMemo(() => {
    if (!position || !targetPoi) return null;
    return getDistanceMeters(
      position.lat,
      position.lng,
      targetPoi.lat,
      targetPoi.lng
    );
  }, [position, targetPoi]);

  const entryPoint = useMemo(() => {
    if (!campusGraph || !targetPoi) return null;
    const nearest = findNearestNode(campusGraph, targetPoi.lat, targetPoi.lng);
    if (!nearest?.key) return null;
    const c = campusGraph.coords.get(nearest.key);
    if (!c) return null;
    return { lat: c.lat, lng: c.lng };
  }, [campusGraph, targetPoi]);

  const isInsideCampus = useMemo(() => {
    if (!campusGraph || !position) return false;
    const nearest = findNearestNode(campusGraph, position.lat, position.lng);
    const baseThreshold = 30;
    const accuracy = typeof position.accuracy === "number" ? position.accuracy : 0;
    const threshold = Math.max(baseThreshold, Math.min(120, accuracy + 20));
    return typeof nearest?.distance === "number" && nearest.distance <= threshold;
  }, [campusGraph, position]);

  const [gpsFrom, setGpsFrom] = useState(null);
  useEffect(() => {
    if (!position) return;
    if (!gpsFrom) {
      setGpsFrom({ lat: position.lat, lng: position.lng });
      return;
    }
    const d = getDistanceMeters(
      gpsFrom.lat,
      gpsFrom.lng,
      position.lat,
      position.lng
    );
    if (d > 3) {
      setGpsFrom({ lat: position.lat, lng: position.lng });
    }
  }, [position, gpsFrom]);

  const { path: osrmPath, loading: osrmLoading, error: osrmError } = useOsrmRoute(
    position ? { lat: position.lat, lng: position.lng } : null,
    entryPoint,
    {
      enabled: !!position && !!entryPoint && !isInsideCampus,
      profile: profile === "cycling" ? "bike" : "foot",
    }
  );

  const {
    path: gpsCampusPath,
    loading: gpsCampusLoading,
    error: gpsCampusError,
  } = useCampusRoute(
    gpsFrom,
    targetPoi,
    {
      enabled: !!gpsFrom && !!targetPoi && isInsideCampus,
      connectToWaypoints: false,
      fallbackToStraight: false,
    }
  );

  const trimPathByPosition = useMemo(() => {
    return (path, pos, threshold = 3) => {
      if (!path?.length || !pos) return path;
      let bestIdx = -1;
      let bestD = Infinity;
      for (let i = 0; i < path.length; i++) {
        const [lat, lng] = path[i];
        const d = getDistanceMeters(pos.lat, pos.lng, lat, lng);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      if (bestIdx <= 0 || bestD > threshold) return path;
      return path.slice(bestIdx);
    };
  }, []);

  const baseRouteFull = useMemo(() => {
    if (baseCampusPath?.length > 1) return baseCampusPath;
    if (mapaPois.length > 1) return mapaPois.map((p) => p.position);
    return [];
  }, [baseCampusPath, mapaPois]);

  const baseRouteDistanceMeters = useMemo(() => {
    return getPathDistanceMeters(baseRouteFull);
  }, [baseRouteFull]);

  const baseRouteDistanceLabel = useMemo(() => {
    if (!baseRouteDistanceMeters) return "—";
    if (baseRouteDistanceMeters >= 1000) {
      return `${(baseRouteDistanceMeters / 1000).toFixed(2)} km`;
    }
    return `${Math.round(baseRouteDistanceMeters)} m`;
  }, [baseRouteDistanceMeters]);

  useEffect(() => {
    if (!routeStarted || completada) return;
    if (!mapaPois.length) return;
    if (poisCompletados.length < mapaPois.length) return;

    const completeRoute = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.id) {
          setCompletada(true);
          return;
        }
        setRegistrando(true);
        const poiIds = Array.isArray(rutaPoiIds) ? rutaPoiIds.filter(Boolean) : [];
        await registrarRuta(user.id, {
          ruta_id: ruta?.id ?? null,
          nombre: ruta?.nombre ?? "Ruta completada",
          poi_ids: poiIds,
          poi_count: poiIds.length || mapaPois.length || 0,
          distancia: Math.round(baseRouteDistanceMeters || 0),
          duracion: 0,
          completed_at: new Date().toISOString(),
          completada: true,
        });
        setCompletada(true);
      } catch (err) {
        console.error(err);
        setCompletada(true);
      } finally {
        setRegistrando(false);
      }
    };

    completeRoute();
  }, [routeStarted, completada, ruta, mapaPois, poisCompletados, rutaPoiIds, baseRouteDistanceMeters]);

  useEffect(() => {
    if (completada) {
      if (audioEnabled && speechInProgress) {
        setDeferCompleteModal(true);
      } else {
        setShowCompleteModal(true);
      }
    }
  }, [completada, audioEnabled, speechInProgress]);

  useEffect(() => {
    if (!routeStarted) return;
    if (poisCompletados.length === 0) return;
    const idx = poisCompletados[poisCompletados.length - 1];
    if (idx === lastAnnouncedRef.current) return;

    if (audioEnabled) {
      speakPoiByIndex(idx);
      lastAnnouncedRef.current = idx;
      setPendingPoiIndex(null);
    } else if (audioPreference !== false) {
      setPendingPoiIndex(idx);
    }
  }, [poisCompletados, routeStarted, audioEnabled, audioPreference]);

  useEffect(() => {
    if (!audioEnabled) {
      stopSpeech();
      return;
    }
    if (!routeStarted) return;
    if (pendingPoiIndex !== null && pendingPoiIndex !== lastAnnouncedRef.current) {
      speakPoiByIndex(pendingPoiIndex);
      lastAnnouncedRef.current = pendingPoiIndex;
      setPendingPoiIndex(null);
    }
  }, [audioEnabled, routeStarted, pendingPoiIndex]);

  const gpsCampusPathTrimmed = useMemo(() => {
    return trimPathByPosition(gpsCampusPath, position, 3);
  }, [gpsCampusPath, position, trimPathByPosition]);

  const gpsCampusPathFinal = useMemo(() => {
    if (!isInsideCampus) return [];
    if (!targetPoi || !gpsFrom) return gpsCampusPathTrimmed;
    const poiPos = [targetPoi.lat, targetPoi.lng];
    let path = Array.isArray(gpsCampusPathTrimmed) ? [...gpsCampusPathTrimmed] : [];

    if (path.length === 0) {
      const nearest = campusGraph
        ? findNearestNode(campusGraph, gpsFrom.lat, gpsFrom.lng)
        : null;
      if (nearest?.key) {
        const c = campusGraph.coords.get(nearest.key);
        if (c) {
          return [
            [gpsFrom.lat, gpsFrom.lng],
            [c.lat, c.lng],
            poiPos,
          ];
        }
      }
      return [
        [gpsFrom.lat, gpsFrom.lng],
        poiPos,
      ];
    }

    const [startLat, startLng] = path[0];
    const dStart = getDistanceMeters(gpsFrom.lat, gpsFrom.lng, startLat, startLng);
    if (dStart > 8) {
      path.unshift([gpsFrom.lat, gpsFrom.lng]);
    }

    const [endLat, endLng] = path[path.length - 1];
    const dEnd = getDistanceMeters(poiPos[0], poiPos[1], endLat, endLng);
    if (dEnd > 3) {
      path.push(poiPos);
    }

    return path;
  }, [gpsCampusPathTrimmed, targetPoi, gpsFrom, isInsideCampus, campusGraph]);

  const osrmPathTrimmed = useMemo(() => {
    return trimPathByPosition(osrmPath, position, 3);
  }, [osrmPath, position, trimPathByPosition]);

  const routeLine = useMemo(() => {
    if (!baseRouteFull?.length) return null;
    const lineCoords = baseRouteFull.map(([lat, lng]) => [lng, lat]);
    return turf.lineString(lineCoords);
  }, [baseRouteFull]);

  const [progressIdx, setProgressIdx] = useState(0);
  useEffect(() => {
    setProgressIdx(0);
  }, [baseRouteFull]);

  const baseRouteRemaining = useMemo(() => {
    if (!baseRouteFull?.length) return [];
    const sliced = baseRouteFull.slice(progressIdx);
    if (sliced.length >= 2) return sliced;
    if (baseRouteFull.length >= 2) return baseRouteFull.slice(-2);
    return sliced;
  }, [baseRouteFull, progressIdx]);

  const snapTarget = useMemo(() => {
    if (!routeLine || !position) return null;
    const p = turf.point([position.lng, position.lat]);
    const snapped = turf.nearestPointOnLine(routeLine, p);
    const [lng, lat] = snapped.geometry.coordinates;
    return { lat, lng };
  }, [routeLine, position]);

  const offRoute = useMemo(() => {
    if (!routeLine || !position) return false;
    const p = turf.point([position.lng, position.lat]);
    const snapped = turf.nearestPointOnLine(routeLine, p);
    // snapped.properties.dist es en unidades del turf (depende versión),
    // entonces mejor calcula distancia manual:
    const [lng, lat] = snapped.geometry.coordinates;
    const d = getDistanceMeters(position.lat, position.lng, lat, lng);
    return d > OFF_ROUTE_METERS;
  }, [routeLine, position, OFF_ROUTE_METERS]);

  useEffect(() => {
    if (!position || !baseRouteFull?.length || offRoute) return;
    const threshold = 12;
    let bestIdx = -1;
    let bestD = Infinity;
    for (let i = 0; i < baseRouteFull.length; i++) {
      const [lat, lng] = baseRouteFull[i];
      const d = getDistanceMeters(position.lat, position.lng, lat, lng);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0 && bestD <= threshold && bestIdx > progressIdx) {
      setProgressIdx(bestIdx);
    }
  }, [position, baseRouteFull, progressIdx, offRoute]);

  const { path: rejoinPath, loading: campusLoading, error: campusError } = useCampusRoute(
    position ? { lat: position.lat, lng: position.lng } : null,
    snapTarget,
    { enabled: !!position && !!snapTarget && offRoute }
  );


  const handleStartRoute = () => {
    if (!canStartRoute) return;
    if (audioPreference === null) {
      setShowAudioPrompt(true);
      return;
    }
    setRouteStarted(true);
  };


  //sin GPS
  // ==============================
// RUTAS PARA MAPVIEW
// ==============================
  const routesForMap = useMemo(() => {
    const routes = [];

    const showGpsTracking = routeStarted ? offRoute : !enInicioRuta;

    // 1) Ruta turística oficial (la dibujada)
    if (baseRouteRemaining?.length > 1) {
      routes.push({
        id: "base",
        nombre: "Ruta Turística",
        path: baseRouteRemaining,
      });
    } else if (false) {
      routes.push({
        id: "base",
        nombre: "Ruta Turística",
        path: mapaPois.map((p) => p.position),
      });
    }

    // 2) GPS externo (OSRM) hacia el campus
    if (showGpsTracking && osrmPathTrimmed?.length > 1) {
      routes.push({
        id: "gps-osrm",
        nombre: "GPS (OSRM)",
        path: osrmPathTrimmed,
      });
    }

    // 3) GPS dentro del campus hasta el primer POI
    if (showGpsTracking && gpsCampusPathFinal?.length > 1) {
      routes.push({
        id: "gps-campus",
        nombre: "GPS (Campus)",
        path: gpsCampusPathFinal,
      });
    }

    return routes;
  }, [baseRouteRemaining, osrmPathTrimmed, gpsCampusPathFinal, routeStarted, offRoute, enInicioRuta]);

  const rutaActivaForMap = useMemo(() => {
    return routesForMap.find((r) => r.id === "base") ?? null;
  }, [routesForMap]);

  const mapaPoisVisibles = useMemo(() => {
    if (!routeStarted) return mapaPois;
    return mapaPois.filter((_, idx) => !poisCompletados.includes(idx));
  }, [mapaPois, poisCompletados, routeStarted]);

  useEffect(() => {
    if (!routeStarted || completada) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [routeStarted, completada]);


  console.log("ruta keys", ruta && Object.keys(ruta));
  console.log("ruta raw", ruta);
  console.log("ruta puntos", ruta?.puntos?.length);
  console.log("base campus path", baseCampusPath?.length);
 

  if (loadError) {
    return <p className="text-center py-10 text-red-500">{loadError}</p>;
  }

  if (!ruta) return <p className="text-center py-10">Cargando ruta...</p>;


  return (
    <div className="container mx-auto py-8 px-4">
      <header className="mb-8">
        <h1 className="font-headline text-4xl font-bold text-primary">
          {ruta.nombre}
        </h1>

        {ruta.descripcion && (
          <p className="mt-2 text-muted-foreground">{ruta.descripcion}</p>
        )}

        <div className="mt-2 flex items-center gap-4">
          <Badge variant="secondary">{ruta.categoria ?? "—"}</Badge>
          <p className="text-muted-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {ruta.puntos?.length ?? 0} Puntos de Interés
          </p>
          <p className="text-muted-foreground flex items-center gap-2">
            <Route className="h-4 w-4" />
            {baseRouteDistanceLabel}
          </p>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 mb-2">
        <label className="text-sm">Modo:</label>
        <select
          value={profile}
          onChange={(e) => setProfile(e.target.value)}
          className="border rounded px-2 py-1 text-sm"
        >
          <option value="walking">Peatonal</option>
          <option value="cycling">Bicicleta</option>
        </select>

        <div className="flex items-center gap-2">
          <label className="text-sm">Audio:</label>
          <button
            type="button"
            className={`px-2 py-1 text-sm rounded border ${audioEnabled ? "bg-green-50 border-green-400" : "bg-gray-50 border-gray-300"}`}
            onClick={() => {
              setAudioEnabled((prev) => {
                const next = !prev;
                if (next && audioPreference === null) setAudioPreference(true);
                return next;
              });
            }}
          >
            {audioEnabled ? "ON" : "OFF"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm">Idioma:</label>
          <select
            value={audioLang}
            onChange={(e) => setAudioLang(e.target.value)}
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="es">Espanol</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm">Velocidad:</label>
          <select
            value={audioRate}
            onChange={(e) => setAudioRate(Number(e.target.value))}
            className="border rounded px-2 py-1 text-sm"
          >
            <option value={0.75}>0.75x</option>
            <option value={1}>1x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5" />
                Mapa de la Ruta
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="h-[400px] rounded-lg overflow-hidden border">
                <MapView
                  pois={mapaPoisVisibles}
                  routes={routesForMap}
                  rutaActiva={rutaActivaForMap}
                  userLocation={position ? { lat: position.lat, lng: position.lng } : null}
                  onSelectPoi={setSelectedPoi}
                  onMediaOpen={handleMediaOpen}
                  onMediaClose={handleMediaClose}
                />

                {(campusLoading || baseCampusLoading || osrmLoading || gpsCampusLoading) && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Calculando ruta…
                  </p>
                )}

                {(baseCampusError || campusError || osrmError || gpsCampusError) && (
                  <p className="text-sm text-red-600 mt-2">
                    {baseCampusError || campusError || osrmError || gpsCampusError}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {selectedPoi && (
            <Card>
              <CardHeader>
                <CardTitle>Detalle del POI</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-[45vh] overflow-y-auto pr-1">
                  <h3 className="font-semibold">{selectedPoi.nombre}</h3>
                  {selectedPoi.ubicacion && (
                    <p className="text-xs text-muted-foreground">{selectedPoi.ubicacion}</p>
                  )}

                  {Array.isArray(selectedPoi.multimedia) && selectedPoi.multimedia.length > 0 && (
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      {selectedPoi.multimedia.slice(0, 6).map((m, idx) => (
                        <button
                          key={`${selectedPoi.id}-img-${idx}`}
                          type="button"
                          className="h-16 w-full rounded overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary"
                          onClick={() => openViewer(selectedPoi, selectedPoi.multimedia, idx)}
                          aria-label={`Abrir multimedia ${idx + 1} de ${selectedPoi.nombre}`}
                        >
                          {isVideo(m) ? (
                            <video
                              src={m.url}
                              className="h-16 w-full object-cover"
                              muted
                            />
                          ) : (
                            <img
                              src={m.url}
                              alt={selectedPoi.nombre}
                              className="h-16 w-full object-cover"
                              loading="lazy"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedPoi.raw?.funcion && (
                    <p className="mt-2 text-xs">
                      <span className="font-semibold">Funcion: </span>
                      {selectedPoi.raw.funcion}
                    </p>
                  )}

                  {selectedPoi.raw?.importancia && (
                    <p className="text-xs">
                      <span className="font-semibold">Importancia: </span>
                      {selectedPoi.raw.importancia}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle>Puntos de Interés</CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-sm text-muted-foreground mb-2">
                Progreso de la ruta:{" "}
                <strong>
                  {poisCompletados.length} / {ruta.puntos.length} POIs
                </strong>
              </p>

              <ul className="space-y-4">
                {(ruta.puntos || []).map((p, idx) => {
                  const esActual = routeStarted && idx === poiActualIndex;
                  const completado = routeStarted && poisCompletados.includes(idx);
                  const order = idx + 1;
                  const color = getPoiColor(order);

                  return (
                    <li
                      key={`${ruta.id}-p-${idx}`}
                      className={`flex items-center gap-4 p-3 rounded-lg border
                        ${completado ? "bg-green-50 border-green-300" : ""}
                        ${esActual ? "bg-blue-50 border-blue-400" : ""}
                      `}
                    >
                      <div
                        className="shrink-0 w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center border border-white shadow"
                        style={{ backgroundColor: color }}
                        aria-label={`POI ${order}`}
                        title={`POI ${order}`}
                      >
                        {order}
                      </div>
                      <img
                        src={p.imagen}
                        alt={p.nombre}
                        className="w-20 h-14 rounded-md object-cover bg-muted"
                      />

                      <div className="flex-1">
                        <p className="font-semibold flex items-center gap-2">
                          {p.nombre}
                          {completado && <CheckCircle className="h-4 w-4 text-green-600" />}
                          {esActual && <Navigation className="h-4 w-4 text-blue-600" />}
                        </p>

                        {p.ubicacion && (
                          <p className="text-sm text-muted-foreground">{p.ubicacion}</p>
                        )}

                        <p className="text-xs mt-1">
                          {completado
                            ? "POI completado"
                            : esActual
                            ? "Dirígete a este punto"
                            : "Pendiente"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          {!canStartRoute && !routeStarted && (
            <div className="mb-4 rounded-lg border border-secondary/40 bg-secondary/10 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-secondary mt-0.5" />

                <div>
                  <p className="font-semibold text-secondary">
                    Dirígete al inicio de la ruta
                  </p>

                  <p className="text-sm text-muted-foreground mt-1">
                    Debes comenzar la ruta desde el punto inicial para garantizar el
                    recorrido correcto.
                  </p>

                  {distanceToStart !== null && (
                    <p className="text-sm mt-1">
                      Distancia al inicio:{" "}
                      <strong>{Math.round(distanceToStart)} m</strong>
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {!enInicioRuta && position && !routeStarted && (
            <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm">
              <p className="font-semibold text-yellow-800">
                Dirígete al inicio de la ruta
              </p>
              <p className="text-yellow-700">
                Debes comenzar el recorrido desde el punto inicial para garantizar el orden correcto.
              </p>
            </div>
          )}

          {routeStarted && distanceToTarget !== null && distanceToTarget > POI_RADIUS_METERS && (
            <div className="rounded-lg border border-blue-300 bg-blue-50 p-4 text-sm">
              <p className="font-semibold text-blue-800">
                Dirígete al siguiente punto
              </p>
              <p className="text-blue-700">
                Distancia aproximada: <strong>{Math.round(distanceToTarget)} m</strong>
              </p>
            </div>
          )}

          <Button
            size="lg"
            className="w-full"
            onClick={handleStartRoute}
            disabled={!canStartRoute || completada || registrando || routeStarted}
          >
            <CheckCircle className="mr-2 h-5 w-5" />
            {canStartRoute
              ? completada
                ? "Ruta Completada ✓"
                : routeStarted
                ? "Ruta en curso"
                : "Iniciar Ruta"
              : "Dirígete al inicio para comenzar"}
          </Button>

        </div>
      </div>

      {showAudioPrompt && (
        <div className="fixed inset-0 z-[1000] bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-lg shadow-xl">
            <div className="p-4 border-b font-semibold">Visita con audio</div>
            <div className="p-4 text-sm">
              Quieres una visita con audio o prefieres ir por tu cuenta?
            </div>
            <div className="p-4 flex justify-end gap-2">
              <button
                type="button"
                className="px-3 py-2 rounded border bg-white"
                onClick={() => {
                  setAudioPreference(false);
                  setAudioEnabled(false);
                  setShowAudioPrompt(false);
                  setPendingPoiIndex(null);
                  stopSpeech();
                  setRouteStarted(true);
                }}
              >
                Ir por mi cuenta
              </button>
              <button
                type="button"
                className="px-3 py-2 rounded border bg-primary text-white"
                onClick={() => {
                  setAudioPreference(true);
                  setAudioEnabled(true);
                  setShowAudioPrompt(false);
                  setRouteStarted(true);
                }}
              >
                Audio
              </button>
            </div>
          </div>
        </div>
      )}

      {showCompleteModal && (
        <div className="fixed inset-0 z-[1000] bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-lg shadow-xl">
            <div className="p-4 border-b font-semibold">Continuar explorando rutas?</div>
            <div className="p-4 text-sm">
              Tu ruta ha sido completada. Quieres seguir explorando rutas?
            </div>
            <div className="p-4 flex justify-end gap-2">
              <button
                type="button"
                className="px-3 py-2 rounded border bg-white"
                onClick={() => {
                  setShowCompleteModal(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Volver al inicio
              </button>
              <button
                type="button"
                className="px-3 py-2 rounded border bg-primary text-white"
                onClick={() => {
                  setShowCompleteModal(false);
                  navigate("/rutas");
                }}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {viewer.open && (
        <div className="fixed inset-0 z-[999] bg-black/80 flex items-center justify-center p-4">
          <button
            onClick={closeViewer}
            className="absolute top-4 right-4 text-white text-3xl"
            aria-label="Cerrar"
          >
            ×
          </button>

          {viewer.items.length > 1 && (
            <>
              <button
                onClick={prevMedia}
                className="absolute left-2 sm:left-4 text-white text-4xl"
                aria-label="Anterior"
              >
                ‹
              </button>
              <button
                onClick={nextMedia}
                className="absolute right-2 sm:right-4 text-white text-4xl"
                aria-label="Siguiente"
              >
                ›
              </button>
            </>
          )}

          <div className="w-full max-w-5xl">
            <div className="text-white mb-2 text-center text-sm">{viewer.title}</div>
            {isVideo(viewer.items[viewer.index]) ? (
              <video
                src={viewer.items[viewer.index].url}
                controls
                autoPlay
                className="w-full max-h-[80vh]"
              />
            ) : (
              <img
                src={viewer.items[viewer.index].url}
                alt={viewer.title}
                className="w-full max-h-[80vh] object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
