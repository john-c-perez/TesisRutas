import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePoisDisponibles } from "../../../hooks/usePoisDrag/usePoisDisponibles";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

import { useRutasAdmin } from "../../../hooks/useRutasAdmin/useRutasAdmin";
import { sugerirPois } from "../../../api/rutas/rutas"; // usa endpoint real /rutas/sugerencias

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

export default function CrearRuta() {
  const navigate = useNavigate();
  const { crearRuta, loading } = useRutasAdmin();

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    categoria: "",
    poiIdsText: "",
  });

  const [sugs, setSugs] = useState([]);
  const [sugLoading, setSugLoading] = useState(false);
  const [selectedPois, setSelectedPois] = useState([]); // cada elemento: { id: "poi_id", nombre: "POI Nombre" }

  const { pois: initialPois, loading: poisLoading } = usePoisDisponibles();
  const [allPois, setAllPois] = useState([]);
  useEffect(() => setAllPois(initialPois), [initialPois]);

  useEffect(() => {
  const text = selectedPois.map(p => p.id).join("\n");
  setForm(f => ({ ...f, poiIdsText: text }));
  }, [selectedPois]);

  const poiIds = form.poiIdsText
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSuggest = async () => {
    // requiere: actual + seleccionados (contrato backend)
    const actual = poiIds[poiIds.length - 1];
    if (!actual) {
      alert("Primero ingresa al menos 1 POI ID para usarlo como 'actual'.");
      return;
    }

    try {
      setSugLoading(true);
      const res = await sugerirPois({
        actual,
        seleccionados: poiIds,
      });

      setSugs(Array.isArray(res?.sugerencias) ? res.sugerencias : []);
    } finally {
      setSugLoading(false);
    }
  };

  const addPoiFromSuggestion = (poiId) => {
    const next = [...poiIds, poiId];
    setForm((f) => ({ ...f, poiIdsText: next.join("\n") }));
  };

  const handleSubmit = async (e) => {
      e.preventDefault();

      if (selectedPois.length === 0) {
        alert("Debes seleccionar al menos un POI para la ruta.");
        return;
      }

      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        categoria: form.categoria,
        pois: selectedPois.map((poi, index) => ({ poi_id: poi.id, orden: index })),
      };

      await crearRuta(payload);
      navigate("/admin/rutas");
  };
  
  const handleDragEnd = (result) => {
    const { source, destination } = result;
      if (!destination) return;

      // Arrastrando desde POIs disponibles a seleccionados
      if (source.droppableId === "pois-disponibles" && destination.droppableId === "pois-seleccionados") {
        const poi = allPois[source.index];
        // Agregar a seleccionados
        setSelectedPois([...selectedPois, { id: poi.id || poi._id, nombre: poi.nombre }]);
        // Quitar de disponibles
        const nuevosDisponibles = Array.from(allPois);
        nuevosDisponibles.splice(source.index, 1);
        setAllPois(nuevosDisponibles);
      }

      // Reordenando dentro de seleccionados
      if (source.droppableId === "pois-seleccionados" && destination.droppableId === "pois-seleccionados") {
        const items = Array.from(selectedPois);
        const [moved] = items.splice(source.index, 1);
        items.splice(destination.index, 0, moved);
        setSelectedPois(items);
      }

      // (Opcional) podrías manejar drag de seleccionados hacia disponibles, pero normalmente se hace con la X
  };  

  return (
    <div className="container mx-auto py-8 max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Crear Ruta</CardTitle>
        </CardHeader>

        <CardContent>
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex gap-4">
              {/* POIs disponibles */}
              <Droppable droppableId="pois-disponibles">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    {...provided.dragHandleProps}
                    className="w-1/2 p-2 border rounded bg-gray-50 max-h-96 overflow-auto"
                  >
                    <h4 className="text-sm font-semibold mb-2">POIs Disponibles</h4>
                    {allPois.map((poi, index) => (
                      <Draggable key={poi.id || poi._id} draggableId={poi.id || poi._id} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="p-2 mb-1 border rounded bg-white cursor-pointer"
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

              {/* POIs seleccionados */}
              <Droppable droppableId="pois-seleccionados">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="w-1/2 p-2 border rounded bg-gray-50 max-h-96 overflow-auto"
                  >
                    <h4 className="text-sm font-semibold mb-2">POIs en la ruta</h4>
                    {selectedPois.map((poi, index) => (
                      <Draggable key={poi.id} draggableId={poi.id} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="p-2 mb-1 border rounded bg-white cursor-pointer flex justify-between items-center"
                          >
                            {poi.nombre}
                            <button
                              type="button"
                              className="text-red-500 text-xs"
                              onClick={() => {
                                // Quitar de seleccionados
                                const newSelected = selectedPois.filter((p) => p.id !== poi.id);
                                setSelectedPois(newSelected);
                                // Volver a agregar a disponibles
                                setAllPois([...allPois, { id: poi.id, nombre: poi.nombre }]);
                              }}
                            >
                              X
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
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              placeholder="Nombre de la ruta"
              className="w-full border rounded px-3 py-2"
              required
            />

            <input
              name="categoria"
              value={form.categoria}
              onChange={handleChange}
              placeholder="Categoría (opcional)"
              className="w-full border rounded px-3 py-2"
            />

            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              placeholder="Descripción"
              className="w-full border rounded px-3 py-2"
              rows={3}
            />

            <textarea
              name="poiIdsText"
              value={form.poiIdsText}
              onChange={handleChange}
              placeholder={"POI IDs (uno por línea)\nEj:\n65f...a1\n65f...b2\n65f...c3\n65f...d4"}
              className="w-full border rounded px-3 py-2 font-mono text-sm"
              rows={6}
              required
            />

            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleSuggest} disabled={sugLoading}>
                {sugLoading ? "Sugiriendo..." : "Sugerir POIs próximos"}
              </Button>

              <Button type="submit" disabled={loading}>
                Crear
              </Button>
            </div>

            {sugs.length > 0 && (
              <div className="border rounded p-3 space-y-2">
                <p className="text-sm font-semibold">Sugerencias</p>
                <ul className="space-y-2">
                  {sugs.map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2">
                      <div className="text-sm">
                        <p className="font-medium">{s.nombre}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.ubicacion} · {Number(s.distancia_km).toFixed(2)} km
                        </p>
                      </div>
                      <Button type="button" variant="outline" onClick={() => addPoiFromSuggestion(s.id)}>
                        Agregar
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
