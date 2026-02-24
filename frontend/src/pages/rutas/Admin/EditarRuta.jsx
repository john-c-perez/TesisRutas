import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

import { useRutas } from "../../../hooks/useRutas/useRutas";
import { useRutasAdmin } from "../../../hooks/useRutasAdmin/useRutasAdmin";
import { usePoisDisponibles } from "../../../hooks/usePoisDrag/usePoisDisponibles";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

export default function EditarRuta() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { fetchRutaById } = useRutas();
  const { editarRuta, loading } = useRutasAdmin();
  const { pois: allPoisFromApi } = usePoisDisponibles();

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    categoria: "",
    poiIdsText: "",
  });
  const [availablePois, setAvailablePois] = useState([]);
  const [routePois, setRoutePois] = useState([]);

  useEffect(() => {
    const load = async () => {
      const ruta = await fetchRutaById(id);

      const routePoisMapped = (ruta.pois || []).map((p) => ({
        id: String(p.id || p._id),
        nombre: p.nombre,
      }));

      setRoutePois(routePoisMapped);

      setForm({
        nombre: ruta.nombre || "",
        descripcion: ruta.descripcion || "",
        categoria: ruta.categoria || "",
        poiIdsText: routePoisMapped.map((p) => p.id).join("\n"),
      });
    };
    load();
  }, [id]);


  // -------------------------
  // Filtrar POIs disponibles
  // -------------------------
  useEffect(() => {
    if (!allPoisFromApi.length) return;

    // 1️⃣ Normalizar POIs disponibles (ID SIEMPRE string)
    const normalizedAllPois = allPoisFromApi.map((p) => ({
      id: String(p.id ?? p._id),
      nombre: p.nombre,
    }));

    // 2️⃣ IDs de la ruta (YA vienen bien)
    const routeIds = new Set(routePois.map((p) => String(p.id)));

    // 3️⃣ Filtrado REAL
    const disponibles = normalizedAllPois.filter(
      (p) => !routeIds.has(p.id)
    );

    setAvailablePois(disponibles);
  }, [allPoisFromApi, routePois]);

  // -------------------------
  // Sincronizar textarea
  // -------------------------
  useEffect(() => {
    setForm((f) => ({
      ...f,
      poiIdsText: routePois.map((p) => p.id).join("\n"),
    }));
  }, [routePois]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

   // -------------------------
  // Drag & Drop
  // -------------------------
  const handleDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    // Disponibles → Ruta
    if (
      source.droppableId === "pois-disponibles" &&
      destination.droppableId === "pois-ruta"
    ) {
      const poi = availablePois[source.index];

      setRoutePois([...routePois, poi]);

      const nuevosDisponibles = Array.from(availablePois);
      nuevosDisponibles.splice(source.index, 1);
      setAvailablePois(nuevosDisponibles);
    }

    // Reordenar ruta
    if (
      source.droppableId === "pois-ruta" &&
      destination.droppableId === "pois-ruta"
    ) {
      const items = Array.from(routePois);
      const [moved] = items.splice(source.index, 1);
      items.splice(destination.index, 0, moved);
      setRoutePois(items);
    }
  };

  // -------------------------
  // Submit
  // -------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nombre: form.nombre,
      descripcion: form.descripcion,
      categoria: form.categoria,
      pois: routePois.map((p, idx) => ({
        poi_id: p.id,
        orden: idx,
      })),
    };

    await editarRuta(id, payload);
    navigate("/admin/rutas");
  };

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Editar Ruta</CardTitle>
        </CardHeader>

        <CardContent>
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex gap-4 mb-6">
              {/* POIs disponibles */}
              <Droppable droppableId="pois-disponibles">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="w-1/2 p-3 border rounded bg-gray-50 max-h-96 overflow-auto"
                  >
                    <h4 className="font-semibold mb-2">POIs Disponibles</h4>
                    {availablePois.map((poi, index) => (
                      <Draggable
                        key={poi.id}
                        draggableId={poi.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="p-2 mb-1 bg-white border rounded cursor-pointer"
                          >
                            {poi.nombre}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

              {/* POIs en ruta */}
              <Droppable droppableId="pois-ruta">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="w-1/2 p-3 border rounded bg-gray-50 max-h-96 overflow-auto"
                  >
                    <h4 className="font-semibold mb-2">POIs en la Ruta</h4>
                    {routePois.map((poi, index) => (
                      <Draggable
                        key={poi.id}
                        draggableId={poi.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="p-2 mb-1 bg-white border rounded flex justify-between items-center"
                          >
                            {poi.nombre}
                            <button
                              type="button"
                              className="text-red-500 text-xs"
                              onClick={() => {
                                setRoutePois(
                                  routePois.filter((p) => p.id !== poi.id)
                                );
                                setAvailablePois([...availablePois, poi]);
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          </DragDropContext>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
              required
            />

            <input
              name="categoria"
              value={form.categoria}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />

            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              rows={3}
              className="w-full border rounded px-3 py-2"
            />

            <textarea
              name="poiIdsText"
              value={form.poiIdsText}
              readOnly
              rows={6}
              className="w-full border rounded px-3 py-2 font-mono text-sm bg-gray-50"
            />

            <Button type="submit" disabled={loading}>
              Guardar Cambios
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}