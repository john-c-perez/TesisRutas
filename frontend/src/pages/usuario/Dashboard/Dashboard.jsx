import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../../components/ui/Tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

import { Heart, CheckCircle, Route, User, Shield } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import { useDashboardUsuario } from "../../../hooks/useUsuarios/useDashboardUsuario";
import { useDashboardPOIs } from "../../../hooks/useDashboard/useDashboardPOIs";
import { useDashboardRutas } from "../../../hooks/useDashboard/useDashboardRutas";

export default function Dashboard() {
  const { user } = useAuth();
  const rol = user?.rol;

  const { data: dashboardUser, loading } = useDashboardUsuario();

  const { pois: favoritosPOIs, loading: loadingFavoritos } =
    useDashboardPOIs(dashboardUser?.favoritos);

  const { pois: visitadosPOIs, loading: loadingVisitados } =
    useDashboardPOIs(dashboardUser?.pois_visitados);

  const { rutas: rutasNormalizadas, total: totalRutas } =
    useDashboardRutas(dashboardUser?.rutas_recorridas);

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4">
        <p className="text-muted-foreground text-lg">
          Cargando información del usuario…
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4 space-y-10">
      {/* ================= HEADER ================= */}
      <header className="flex flex-col gap-2">
        <h1 className="font-headline text-4xl font-bold text-primary">
          Mi Panel de Usuario
        </h1>
        <p className="text-lg text-muted-foreground">
          Gestiona tus destinos, rutas y preferencias
        </p>
      </header>

      {/* ============== ACCIONES RÁPIDAS ============== */}
      <section className="flex flex-wrap gap-4">
        <Button asChild>
          <Link to="/perfil" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Mi perfil
          </Link>
        </Button>

        {rol === "administrador" && (
          <Button variant="secondary" asChild>
            <Link to="/admin/usuarios" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Administrar usuarios
            </Link>
          </Button>
        )}
      </section>

      {/* ================= TABS ================= */}
      <Tabs defaultValue="favoritos" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-muted p-1 rounded-xl">
          <TabsTrigger
            value="favoritos"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg"
          >
            <Heart className="mr-2 h-4 w-4 text-secondary" />
            Favoritos
          </TabsTrigger>

          <TabsTrigger
            value="visitados"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg"
          >
            <CheckCircle className="mr-2 h-4 w-4 text-primary" />
            Visitados
          </TabsTrigger>

          <TabsTrigger
            value="rutas"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg"
          >
            <Route className="mr-2 h-4 w-4 text-accent" />
            Rutas Completadas
          </TabsTrigger>
        </TabsList>

        {/* ================= FAVORITOS ================= */}
        <TabsContent value="favoritos" className="mt-6">
          <Card className="border-primary/20 shadow-md">
            <CardHeader>
              <CardTitle className="font-headline">
                Destinos Favoritos
              </CardTitle>
            </CardHeader>

            <CardContent>
              {loadingFavoritos ? (
                <p className="text-muted-foreground">Cargando favoritos…</p>
              ) : favoritosPOIs.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {favoritosPOIs.map((destino) => (
                    <div
                      key={destino.id}
                      className="flex gap-4 p-4 rounded-lg border bg-background hover:shadow transition"
                    >
                      <img
                        src={destino.imagen_principal}
                        alt={destino.nombre}
                        className="w-[110px] h-[80px] rounded-md object-cover"
                      />

                      <div className="space-y-1">
                        <h3 className="font-semibold">{destino.nombre}</h3>
                        <p className="text-sm text-muted-foreground">
                          {destino.categoria}
                        </p>

                        <Button variant="link" asChild className="p-0">
                          <Link to={`/destinos/${destino.id}`}>
                            Ver detalle →
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  No tienes POIs guardados como favoritos.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ================= VISITADOS ================= */}
        <TabsContent value="visitados" className="mt-6">
          <Card className="border-secondary/30 shadow-md">
            <CardHeader>
              <CardTitle className="font-headline">
                Destinos Visitados
              </CardTitle>
            </CardHeader>

            <CardContent>
              {loadingVisitados ? (
                <p className="text-muted-foreground">Cargando visitados…</p>
              ) : visitadosPOIs.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {visitadosPOIs.map((destino) => (
                    <div
                      key={destino.id}
                      className="flex gap-4 p-4 rounded-lg border bg-background"
                    >
                      <img
                        src={destino.imagen_principal}
                        alt={destino.nombre}
                        className="w-[110px] h-[80px] rounded-md object-cover"
                      />

                      <div>
                        <h3 className="font-semibold">{destino.nombre}</h3>
                        <p className="text-sm text-muted-foreground">
                          {destino.categoria}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  Aún no has marcado ningún POI como visitado.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ================= RUTAS ================= */}
        <TabsContent value="rutas" className="mt-6">
          <Card className="border-accent/30 shadow-md">
            <CardHeader>
              <CardTitle className="font-headline">
                Rutas Completadas
              </CardTitle>
            </CardHeader>

            <CardContent>
              {totalRutas > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {rutasNormalizadas.map((ruta, index) => (
                    <div
                      key={ruta.id ?? index}
                      className="flex gap-4 p-4 rounded-lg border bg-background"
                    >
                      <Route className="h-10 w-10 text-accent" />

                      <div>
                        <h3 className="font-semibold">
                          {ruta.nombre ?? `Ruta #${index + 1}`}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {ruta.poiCount} POIs ·{" "}
                          {ruta.distanciaKm.toFixed(2)} km ·{" "}
                          {Math.round(ruta.duracionMin)} min
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  No has completado ninguna ruta todavía.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ================= GESTIÓN DE CONTENIDO ================= */}
      {(rol === "editor" || rol === "administrador") && (
        <section className="rounded-xl border bg-primary/5 p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            Gestión de contenido
          </h2>

          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <Link to="/admin/rutas">Administrar rutas</Link>
            </Button>

            <Button variant="outline" asChild>
              <Link to="/admin/rutas/crear">Crear nueva ruta</Link>
            </Button>
          </div>
        </section>
      )}

      {/* ================= ADMIN ================= */}
      {rol === "administrador" && (
        <section className="rounded-xl border bg-muted p-6">
          <h2 className="text-xl font-semibold mb-3">
            Administración del sistema
          </h2>

          <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
            <li>Gestión completa de rutas y destinos</li>
            <li>Asignación y control de roles de usuario</li>
            <li>Administración de contenido multimedia</li>
            <li>Acceso total a funciones administrativas</li>
          </ul>
        </section>
      )}
    </div>
  );
}
