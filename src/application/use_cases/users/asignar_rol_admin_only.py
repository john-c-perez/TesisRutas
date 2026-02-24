from src.domain.repositories.usuario_repository import IUsuarioRepository

class AsignarRol:

    def __init__(self, repo: IUsuarioRepository):
            self.repo = repo

    def ejecutar(self, user_id: str, nuevo_rol: str):
            roles_validos = ["visitante", "editor", "administrador"]

            if nuevo_rol not in roles_validos:
                raise ValueError("Rol inválido. Debe ser visitante, editor o administrador.")

            usuario = self.repo.obtener_por_id(user_id)
            if not usuario:
                raise ValueError("Usuario no encontrado.")

            usuario.rol = nuevo_rol
            self.repo.actualizar(usuario)

            return usuario
