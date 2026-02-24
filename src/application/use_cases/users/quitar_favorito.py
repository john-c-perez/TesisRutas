from src.domain.repositories.usuario_repository import IUsuarioRepository
class QuitarFavorito:

    def __init__(self, repo: IUsuarioRepository):
        self.repo = repo

    def ejecutar(self, user_id: str, poi_id: str):
        ok = self.repo.quitar_favorito(user_id, poi_id)

        if not ok:
            raise ValueError("No se pudo quitar el POI de favoritos.")

        return True