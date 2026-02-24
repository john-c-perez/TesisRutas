import bcrypt
from src.domain.entities.usuario import Usuario
from src.domain.repositories.usuario_repository import IUsuarioRepository


class RegisterUsuarioUseCase:

    def __init__(self, usuario_repo: IUsuarioRepository):
        self.usuario_repo = usuario_repo

    def execute(self, nombre: str, email: str, password: str) -> Usuario:

        # Validar si ya existe
        existente = self.usuario_repo.obtener_por_email(email)
        if existente:
            raise ValueError("El email ya está registrado.")

        # Hashear contraseña
        password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        # Crear entidad Usuario
        usuario = Usuario(
            id=None,
            nombre=nombre,
            email=email,
            password_hash=password_hash,
        )

        # Guardar
        return self.usuario_repo.crear(usuario)