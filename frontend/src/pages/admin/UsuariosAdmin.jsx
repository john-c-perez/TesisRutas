import { useAuth } from "../../context/AuthContext";
import { useListUsuarios } from "../../hooks/useUsuarios/useListUsuarios";
import { useUpdateRol } from "../../hooks/useUsuarios/useUpdateRol";
import { useDeleteUsuario } from "../../hooks/useUsuarios/useDeleteUsuario";

import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export default function UsuariosAdmin() {
  const { user: currentUser } = useAuth();

  const { usuarios, loading, error, refetch } = useListUsuarios();
  const { cambiarRol, loading: updatingRol } = useUpdateRol();
  const { deleteUsuario, loading: deleting } = useDeleteUsuario();

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <p className="text-muted-foreground">Cargando usuarios…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <p className="text-destructive">Error al cargar usuarios</p>
      </div>
    );
  }

  const handleRolChange = async (userId, newRol) => {
    try {
      await cambiarRol(userId, newRol);
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (userId) => {
    const confirm = window.confirm(
      "¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer."
    );

    if (!confirm) return;

    try {
      await deleteUsuario(userId);
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Administración de Usuarios
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-2 text-left">Nombre</th>
                  <th className="p-2 text-left">Email</th>
                  <th className="p-2 text-left">Rol</th>
                  <th className="p-2 text-left">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id} className="border-t">
                    <td className="p-2">{u.nombre}</td>
                    <td className="p-2">{u.email}</td>

                    {/* ROL */}
                    <td className="p-2">
                      <select
                        className="border rounded px-2 py-1"
                        value={u.rol}
                        disabled={u.id === currentUser.id}
                        onChange={(e) =>
                          handleRolChange(u.id, e.target.value)
                        }
                      >
                        <option value="visitante">Visitante</option>
                        <option value="editor">Editor</option>
                        <option value="administrador">Administrador</option>
                      </select>
                    </td>

                    {/* ACCIONES */}
                    <td className="p-2">
                      {u.id !== currentUser.id ? (
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={deleting}
                          onClick={() => handleDelete(u.id)}
                        >
                          Eliminar
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Tú
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
