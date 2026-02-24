from src.domain.repositories.usuario_repository import IUsuarioRepository

class ListarUsuarios:
    def __init__(self, repo: IUsuarioRepository):
        self.repo = repo

    def ejecutar(self):
        return self.repo.listar()