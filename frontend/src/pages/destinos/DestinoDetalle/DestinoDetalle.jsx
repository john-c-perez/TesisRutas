import { useMemo, useState } from "react";
import { useRef } from "react";
import { useParams } from "react-router-dom";

import { useDestinosContext } from "../../../context/DestinosContext/useDestinosContext";
import { useFavoritos } from "../../../hooks/useFavoritos/useFavoritos.js";
import { useDestinoMultimedia } from "../../../hooks/useDestinos/useDestinoMultimedia";
import { useAuth } from "../../../context/AuthContext";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";

import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";

import { Heart, MapPin, Image as ImageIcon, Upload, Trash2 } from "lucide-react";
import MapaPOI from "../../../components/Mapa/MapaPOI";

export default function DestinoDetalle() {
  const { id } = useParams();
  const fileInputRef = useRef(null);

  const { destinos, loading, error, fetchDestinos } = useDestinosContext();
  const { isFavorito, toggleFavorito, loading: loadingFavorito } = useFavoritos();
  const { user } = useAuth();
  

  // ✅ Hook multimedia (recibe destinoId)
  const {
    uploadMedia,
    deleteMedia,
    loading: multimediaLoading,
    error: multimediaError,
  } = useDestinoMultimedia(fetchDestinos);

  // UI state (mensajes)
  const [adminMsg, setAdminMsg] = useState(null);
  const [adminErr, setAdminErr] = useState(null);
  const [viewer, setViewer] = useState({
  open: false,
  index: 0,
  });

  const isAdmin = useMemo(() => user?.rol === "administrador", [user]);

  const destino = destinos.find(
    (d) => d.id === id || d._id === id
  );
 const destinoId = destino.id || destino._id;
  // =========================
  // Handlers ADMIN
  // =========================
  const handleUpload = async (files) => {
    setAdminMsg(null);
    setAdminErr(null);

    if (!files || files.length === 0) return;

    // backend: 1-3 por request, máx 10 total
    if (files.length > 3) {
      setAdminErr("Solo puedes subir entre 1 y 3 archivos por solicitud.");
      return;
    }

    try {
      await uploadMedia(destinoId, files);
      setAdminMsg("Multimedia subida correctamente.");
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        e?.message ||
        "Error al subir multimedia.";
      setAdminErr(msg);
    }
  };

  const handleDelete = async (publicId) => {
    setAdminMsg(null);
    setAdminErr(null);

    if (!publicId) return;

    const ok = window.confirm("¿Eliminar este archivo multimedia?");
    if (!ok) return;

    try {
      await deleteMedia(destinoId, publicId);
      setAdminMsg("Multimedia eliminada correctamente.");
    } catch (e) {
      const msg =
        e?.response?.data?.detail ||
        e?.message ||
        "Error al eliminar multimedia.";
      setAdminErr(msg);
    }
  };

// carrusel
  const totalMedia = destino.multimedia.length;

  const prevMedia = () =>
    setViewer((v) => ({
      ...v,
      index: (v.index - 1 + totalMedia) % totalMedia,
    }));

  const nextMedia = () =>
    setViewer((v) => ({
      ...v,
      index: (v.index + 1) % totalMedia,
    }));

  // =========================
  // Estados
  // =========================
  if (loading) {
    return (
      <div className="container mx-auto py-12 text-center">
        <p className="text-muted-foreground">Cargando destino…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-12 text-center">
        <p className="text-red-500">Error al cargar el destino.</p>
      </div>
    );
  }

  if (!destino) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h2 className="text-2xl font-semibold">Destino no encontrado</h2>
      </div>
    );
  }

 
  const tieneMultimedia = Array.isArray(destino.multimedia) && destino.multimedia.length > 0;

  return (
    <div className="container mx-auto py-8 px-4">
      {/* HEADER */}
      <header className="mb-8">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
          {destino.nombre}
        </h1>

        <div className="mt-2 flex items-center gap-4 flex-wrap">
          <Badge variant="outline">{destino.importancia}</Badge>

          <Badge variant={destino.activo ? "outline" : "destructive"}>
            {destino.activo ? "Activo" : "Inactivo"}
          </Badge>

          {isAdmin && (
            <Badge variant="secondary">
              Modo administrador
            </Badge>
          )}
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* COLUMNA PRINCIPAL */}
        <div className="lg:col-span-2 space-y-8">
          {/* IMAGEN PRINCIPAL */}
          <Card className="shadow-md overflow-hidden">
            <div className="h-96 w-full bg-muted">
              {destino.multimedia?.[0]?.url ? (
                <img
                  src={destino.multimedia[0].url}
                  alt={destino.nombre}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  Sin imagen disponible
                </div>
              )}
            </div>

            <CardHeader>
              <CardTitle className="font-headline">Descripción</CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-muted-foreground">
                {destino.funcion || destino.importancia}
              </p>
            </CardContent>
          </Card>

          {/* GALERÍA MULTIMEDIA */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <ImageIcon className="h-6 w-6 text-secondary" />
                Galería Multimedia
              </CardTitle>
            </CardHeader>

            <CardContent>
              {!tieneMultimedia ? (
                <p className="text-sm text-muted-foreground">
                  Este destino no tiene multimedia aún.
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {destino.multimedia.map((item, i) => {
                    const isVideo =
                      item.tipo === "video" || item.url?.endsWith(".mp4");

                    return (
                      <div
                        key={item.public_id || item.url}
                        className="relative aspect-video overflow-hidden rounded-lg bg-muted group cursor-pointer"
                        onClick={() =>
                          setViewer({ open: true, index: i })
                        }
                      >
                        {isVideo ? (
                          <video
                            src={item.url}
                            className="h-full w-full object-cover"
                            muted
                            playsInline

                          />
                        ) : (
                          <img
                            src={item.url}
                            alt={destino.nombre}
                            className="h-full w-full object-cover"
                          />
                        )}

                        {/* ADMIN: eliminar */}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(item.public_id);
                            }}
                            disabled={multimediaLoading}
                            className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-1 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* COLUMNA LATERAL */}
        <div className="lg:col-span-1 space-y-8">
          {/* UBICACIÓN */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <MapPin className="h-6 w-6 text-secondary" />
                Ubicación
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground">
                {destino.ubicacion}
              </div>

              <MapaPOI
                nombre={destino.nombre}
                latitud={destino.coordenadas?.latitud}
                longitud={destino.coordenadas?.longitud}
              />
            </CardContent>
          </Card>

          {/* FAVORITOS */}
          <div className="p-4 bg-card rounded-lg shadow-md">
            <Button
              size="lg"
              disabled={loadingFavorito}
              onClick={() => toggleFavorito(destinoId, isFavorito(destinoId))}
              className={`w-full ${
                isFavorito(destino.id)
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-accent hover:bg-accent/90"
              }`}
            >
              <Heart
                className={`mr-2 h-5 w-5 ${
                  isFavorito(destino.id) ? "fill-white" : ""
                }`}
              />
              {isFavorito(destino.id)
                ? "Quitar de Favoritos"
                : "Agregar a Favoritos"}
            </Button>
          </div>

          {/* =========================
              ADMIN: SUBIR MULTIMEDIA
             ========================= */}
          {isAdmin && (
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Administrar Multimedia
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Puedes subir de 1 a 3 archivos por solicitud (máx. 10 en total).
                </p>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    accept="image/*,video/*"
                    disabled={multimediaLoading}
                    className="hidden"
                    onChange={(e) =>
                      handleUpload(Array.from(e.target.files || []))
                    }
                  />

                  <Button
                    type="button"
                    variant="secondary"
                    disabled={multimediaLoading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Elegir archivos
                  </Button>
                </label>

                {multimediaLoading && (
                  <p className="text-sm text-muted-foreground">
                    Procesando multimedia…
                  </p>
                )}

                {(adminMsg || adminErr || multimediaError) && (
                  <div className="space-y-1">
                    {adminMsg && (
                      <p className="text-sm text-green-600">{adminMsg}</p>
                    )}
                    {adminErr && (
                      <p className="text-sm text-red-600">{adminErr}</p>
                    )}
                    {multimediaError && (
                      <p className="text-sm text-red-600">
                        {multimediaError?.response?.data?.detail ||
                          multimediaError?.message ||
                          "Error multimedia"}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      {viewer.open && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
          <button
            onClick={() => setViewer({ open: false, index: 0 })}
            className="absolute top-4 right-4 text-white text-3xl"
          >
            ×
          </button>

          <button
            onClick={prevMedia}
            className="absolute left-4 text-white text-4xl"
          >
            ‹
          </button>

          <button
            onClick={nextMedia}
            className="absolute right-4 text-white text-4xl"
          >
            ›
          </button>

          <div className="max-w-5xl w-full px-4">
            {destino.multimedia[viewer.index].tipo === "video" ? (
              <video
                src={destino.multimedia[viewer.index].url}
                controls
                autoPlay
                className="w-full max-h-[80vh]"
              />
            ) : (
              <img
                src={destino.multimedia[viewer.index].url}
                className="w-full max-h-[80vh] object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
