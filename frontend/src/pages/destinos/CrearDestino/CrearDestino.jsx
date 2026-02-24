import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useDestinosContext } from "../../../context/DestinosContext/useDestinosContext";

import { Button } from "../../../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";

export default function CrearDestino() {
  const { create } = useDestinosContext();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    ubicacion: "",
    importancia: "",
    anio_construccion: "",
    coordenadas: {
      latitud: "",
      longitud: "",
    },
    arquitecto: "",
    area_construccion: "",
    funcion: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    await create({
      ...form,
      anio_construccion: [Number(form.anio_construccion)],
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
            Crear Destino
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nombre */}
            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Nombre"
              required
              value={form.nombre}
              onChange={(e) =>
                setForm({ ...form, nombre: e.target.value })
              }
            />

            {/* Ubicación */}
            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Ubicación"
              required
              value={form.ubicacion}
              onChange={(e) =>
                setForm({ ...form, ubicacion: e.target.value })
              }
            />

            {/* Importancia */}
            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Importancia"
              required
              value={form.importancia}
              onChange={(e) =>
                setForm({ ...form, importancia: e.target.value })
              }
            />

            {/* Año de construcción */}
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

            {/* Arquitecto */}
            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Arquitecto"
              value={form.arquitecto}
              onChange={(e) =>
                setForm({ ...form, arquitecto: e.target.value })
              }
            />

            {/* Área de construcción */}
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

            {/* Función */}
            <input
              className="w-full rounded-md border px-3 py-2 text-sm"
              placeholder="Función"
              value={form.funcion}
              onChange={(e) =>
                setForm({ ...form, funcion: e.target.value })
              }
            />

            {/* Coordenadas */}
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="Latitud"
                required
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
              />

              <input
                type="number"
                className="w-full rounded-md border px-3 py-2 text-sm"
                placeholder="Longitud"
                required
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
              />
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full">
              Crear Destino
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
