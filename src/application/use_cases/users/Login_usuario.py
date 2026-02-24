import bcrypt
from src.domain.repositories.usuario_repository import IUsuarioRepository
from src.domain.entities.usuario import Usuario


class LoginUsuarioUseCase:

    def __init__(self, usuario_repo: IUsuarioRepository):
        self.usuario_repo = usuario_repo

    def execute(self, email: str, password: str) -> Usuario:

        usuario = self.usuario_repo.obtener_por_email(email)
        if not usuario:
            raise ValueError("Credenciales incorrectas.")

        # Comparar contraseña
        if not bcrypt.checkpw(password.encode("utf-8"), usuario.password_hash.encode("utf-8")):
            raise ValueError("Contraseña incorrectas.")

        return usuario