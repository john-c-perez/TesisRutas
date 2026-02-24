import { useEffect } from "react";
import { Link } from "react-router-dom";

import { useDestinosContext } from "../../../context/DestinosContext/useDestinosContext";
import { useAuth } from "../../../context/AuthContext";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";

import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";

export default function DestinosList() {
  const {
    destinos,
    loading,
    error,
    toggleEstado,
    remove,
  } = useDestinosContext();

  const { user } = useAuth();

  if (loading) {
    return (
      <div className="container mx-auto py-12 text-center">
        <p className="text-muted-foreground">Cargando destinos…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-12 text-center">
        <p className="text-red-500">
          Error al cargar destinos. Intenta nuevamente.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <header className="mb-8 text-center">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
          Destinos Turísticos
        </h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
          Explora los puntos de interés verificados por nuestros expertos.
        </p>
      </header>

      {(user?.rol === "editor" || user?.rol === "administrador") && (
        <div className="mb-6 flex justify-end">
          <Button asChild>
            <Link to="/admin/destinos/crear">
              + Crear Destino
            </Link>
          </Button>
        </div>
      )}

      {destinos.length === 0 ? (
        <p className="text-center text-muted-foreground">
          No hay destinos disponibles.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {destinos.map((destino) => (
            <Card
              key={destino.id}
              className="flex flex-col overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300"
            >
              {/* IMAGEN */}
              <div className="relative h-48 w-full bg-muted">
                {destino.multimedia?.[0]?.url ? (
                  <img
                    src={destino.multimedia[0].url}
                    alt={destino.nombre}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground">
                    Sin imagen
                  </div>
                )}

                <Badge
                  variant={destino.activo ? "outline" : "destructive"}
                  className="absolute top-2 right-2"
                >
                  {destino.activo ? "Activo" : "Inactivo"}
                </Badge>
              </div>

              <CardHeader>
                <CardTitle className="font-headline text-xl h-14">
                  {destino.nombre}
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {destino.importancia}
                </p>
              </CardContent>

              <CardFooter className="flex flex-col gap-2 pt-4">
                {/* VER DETALLE */}
                <Button
                  asChild
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                >
                  <Link to={`/destinos/${destino.id}`}>
                    Ver Detalle
                  </Link>
                </Button>

                {/* EDITAR */}
                {(user?.rol === "editor" || user?.rol === "administrador") && (
                  <Button asChild variant="outline" className="w-full">
                    <Link to={`/admin/destinos/editar/${destino.id}`}>
                      Editar
                    </Link>
                  </Button>
                )}

                {/* ACTIVAR / DESACTIVAR */}
                {(user?.rol === "editor" || user?.rol === "administrador") && (
                  <Button
                    variant={destino.activo ? "outline" : "secondary"}
                    onClick={() => toggleEstado(destino.id)}
                    className="w-full"
                  >
                    {destino.activo ? "Desactivar" : "Activar"}
                  </Button>
                )}

                {/* ELIMINAR */}
                {user?.rol === "administrador" && (
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={() => {
                      if (
                        window.confirm(
                          "¿Eliminar este destino permanentemente? Esta acción no se puede deshacer."
                        )
                      ) {
                        remove(destino.id);
                      }
                    }}
                  >
                    Eliminar
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
