import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2, Plus } from "lucide-react";

import { useRutas } from "../../../hooks/useRutas/useRutas";
import { useRutasAdmin } from "../../../hooks/useRutasAdmin/useRutasAdmin";
import { getPathDistanceMeters } from "../../../lib/geo/distance";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

const formatDistance = (meters) => {
  if (!meters) return "—";
  if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`;
  return `${Math.round(meters)} m`;
};

const getRouteDistance = (ruta) => {
  const path = (ruta.puntos || [])
    .map((p) => p.position)
    .filter((pos) => Array.isArray(pos) && pos.length === 2);
  return getPathDistanceMeters(path);
};

export default function RutasAdminList() {
  const { rutas, fetchRutas, loading, error } = useRutas();
  const { eliminarRuta, loading: deleting } = useRutasAdmin();

  useEffect(() => {
    fetchRutas();
  }, []);

  const handleDelete = async (rutaId) => {
    const ok = window.confirm("¿Eliminar esta ruta?");
    if (!ok) return;
    await eliminarRuta(rutaId);
    await fetchRutas();
  };

  if (loading) return <p className="p-4">Cargando rutas...</p>;

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-500">Error cargando rutas</p>
        <pre className="bg-muted p-3 rounded text-xs overflow-auto">
          {String(error?.message || error)}
        </pre>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Administrar Rutas</h1>

        <Button asChild>
          <Link to="/admin/rutas/crear">
            <Plus className="mr-2 h-4 w-4" />
            Crear Ruta
          </Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {rutas.map((ruta) => (
          <Card key={ruta.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{ruta.nombre}</span>

                <div className="flex gap-2">
                  <Button variant="outline" asChild>
                    <Link to={`/admin/rutas/editar/${ruta.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </Button>

                  <Button
                    variant="destructive"
                    disabled={deleting}
                    onClick={() => handleDelete(ruta.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-sm text-muted-foreground">
                {ruta.descripcion || "—"}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                POIs: {ruta.puntos?.length ?? 0} · Distancia:{" "}
                {formatDistance(getRouteDistance(ruta))}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
