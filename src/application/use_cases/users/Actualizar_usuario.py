import bcrypt
from src.domain.repositories.usuario_repository import IUsuarioRepository
from src.domain.entities.usuario import Usuario


class ActualizarUsuarioUseCase:

    def __init__(self, usuario_repo: IUsuarioRepository):
        self.usuario_repo = usuario_repo

    def execute(self, user_id: str, nombre=None, email=None, password=None, rol=None) -> Usuario:

        usuario = self.usuario_repo.obtener_por_id(user_id)
        if not usuario:
            raise ValueError("Usuario no encontrado.")

        # Actualizaciones opcionales
        if nombre:
            usuario.nombre = nombre

        if email:
            usuario.email = email

        if password:
            usuario.password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        if rol:
            usuario.rol = rol

        return self.usuario_repo.actualizar(usuario)