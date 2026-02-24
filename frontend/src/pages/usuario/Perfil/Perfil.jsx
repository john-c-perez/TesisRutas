import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useUpdateUsuario } from "../../../hooks/useUsuarios/useUpdateUsuario";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";

export default function Perfil() {
  const { user } = useAuth();
  const { updateUsuario, loading } = useUpdateUsuario();

  const [form, setForm] = useState({
    nombre: "",
    email: "",
  });

  // 🔹 Cargar datos del usuario autenticado
  useEffect(() => {
    if (user) {
      setForm({
        nombre: user.nombre ?? "",
        email: user.email ?? "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await updateUsuario(user.id, form);
      alert("Perfil actualizado correctamente");
    } catch (err) {
      console.error(err);
      alert("Error al actualizar el perfil");
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Mi Perfil
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* NOMBRE */}
            <div>
              <label className="block text-sm mb-1">
                Nombre
              </label>
              <input
                type="text"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            {/* EMAIL */}
            <div>
              <label className="block text-sm mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            {/* ROL (SOLO LECTURA) */}
            <div>
              <label className="block text-sm mb-1">
                Rol
              </label>
              <input
                type="text"
                value={user.rol}
                disabled
                className="w-full border rounded px-3 py-2 bg-muted"
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Guardando…" : "Guardar cambios"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
