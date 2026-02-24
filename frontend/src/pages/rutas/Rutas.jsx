import { useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, Route as RouteIcon } from "lucide-react";

import { useRutas } from "../../hooks/useRutas/useRutas";
import { getPathDistanceMeters } from "../../lib/geo/distance";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
} from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";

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

export default function Rutas() {
  const { rutas, fetchRutas, loading, error, isRouteCompleted } = useRutas();

  useEffect(() => {
    fetchRutas();
  }, []);

  if (loading) return <p className="text-center py-10">Cargando rutas...</p>;

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <h2 className="text-xl font-semibold mb-3">Error cargando rutas</h2>
        <pre className="bg-muted p-4 rounded text-xs overflow-auto">
          {String(error?.message || error)}
        </pre>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <header className="mb-8 text-center">
        <h1 className="font-headline text-4xl font-bold text-primary">
          Rutas Turísticas
        </h1>
        <p className="mt-2 text-muted-foreground">
          Explora recorridos patrimoniales y culturales
        </p>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rutas.map((ruta) => (
          <Card key={ruta.id} className="flex flex-col shadow-md">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle>{ruta.nombre}</CardTitle>
                {isRouteCompleted(ruta.id) && (
                  <Badge variant="secondary">Completada</Badge>
                )}
              </div>

              <CardDescription className="flex items-center pt-2">
                <MapPin className="h-4 w-4 mr-2" />
                {ruta.puntos?.length ?? 0} puntos ·{" "}
                {formatDistance(getRouteDistance(ruta))}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground line-clamp-3">
                {ruta.descripcion}
              </p>
            </CardContent>

            <CardFooter>
              <Button asChild className="w-full">
                <Link to={`/rutas/${ruta.id}`}>
                  <RouteIcon className="mr-2 h-4 w-4" />
                  Ver Ruta Completa
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
