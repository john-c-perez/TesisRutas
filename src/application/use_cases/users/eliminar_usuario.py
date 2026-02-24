from src.domain.repositories.usuario_repository import IUsuarioRepository
class EliminarUsuario:

    def __init__(self, repo: IUsuarioRepository):
        self.repo = repo

    def ejecutar(self, user_id: str):
        usuario = self.repo.eliminar(user_id)
        if not usuario:
            raise ValueError("El usuario no existe o ya fue eliminado.")
        return usuario