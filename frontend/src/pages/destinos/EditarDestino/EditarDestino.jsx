import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useDestinosContext } from "../../../context/DestinosContext/useDestinosContext";

import { Button } from "../../../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";

export default function EditarDestino() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { destinos, update } = useDestinosContext();

  const destino = destinos.find(
    (d) => d.id === id || d._id === id
  );

  const [form, setForm] = useState(null);

  // 🔹 Precargar datos
  useEffect(() => {
    if (!destino) return;

    setForm({
      nombre: destino.nombre ?? "",
      ubicacion: destino.ubicacion ?? "",
      importancia: destino.importancia ?? "",
      anio_construccion: Array.isArray(destino.anioConstruccion)
        ? destino.anioConstruccion[0]
        : destino.anioConstruccion ?? "",
      arquitecto: destino.arquitecto ?? "",
      area_construccion: destino.areaConstruccion ?? "",
      funcion: destino.funcion ?? "",
      coordenadas: {
        latitud: destino.coordenadas?.latitud ?? "",
        longitud: destino.coordenadas?.longitud ?? "",
      },
    });
  }, [destino]);

  if (!form) {
    return (
      <div className="container mx-auto py-12 text-center">
        <p className="text-muted-foreground">
          Cargando destino…
        </p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    await update(id, {
      ...form,
      anio_construccion: Number(form.anio_construccion),
      coordenadas: {
        latitud: Number(form.coordenadas.latitud),
        longitud: Number(form.coordenadas.longitud),
      },
      area_construccion: form.area_construccion
        ? Number(form.area_construccion)
        : null,
    });

    navigate("/destinos");
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="max-w-2xl mx-auto shadow-md">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Editar Destino
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Nombre"
              value={form.nombre}
              onChange={(e) =>
                setForm({ ...form, nombre: e.target.value })
              }
              required
            />

            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Ubicación"
              value={form.ubicacion}
              onChange={(e) =>
                setForm({ ...form, ubicacion: e.target.value })
              }
              required
            />

            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Importancia"
              value={form.importancia}
              onChange={(e) =>
                setForm({ ...form, importancia: e.target.value })
              }
              required
            />

            <input
              type="number"
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Año de construcción"
              value={form.anio_construccion}
              onChange={(e) =>
                setForm({
                  ...form,
                  anio_construccion: e.target.value,
                })
              }
            />

            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Arquitecto"
              value={form.arquitecto}
              onChange={(e) =>
                setForm({ ...form, arquitecto: e.target.value })
              }
            />

            <input
              type="number"
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Área de construcción (m²)"
              value={form.area_construccion}
              onChange={(e) =>
                setForm({
                  ...form,
                  area_construccion: e.target.value,
                })
              }
            />

            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Función"
              value={form.funcion}
              onChange={(e) =>
                setForm({ ...form, funcion: e.target.value })
              }
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="Latitud"
                value={form.coordenadas.latitud}
                onChange={(e) =>
                  setForm({
                    ...form,
                    coordenadas: {
                      ...form.coordenadas,
                      latitud: e.target.value,
                    },
                  })
                }
                required
              />

              <input
                type="number"
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="Longitud"
                value={form.coordenadas.longitud}
                onChange={(e) =>
                  setForm({
                    ...form,
                    coordenadas: {
                      ...form.coordenadas,
                      longitud: e.target.value,
                    },
                  })
                }
                required
              />
            </div>

            <Button type="submit" className="w-full">
              Guardar Cambios
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
