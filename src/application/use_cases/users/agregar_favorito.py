from src.domain.repositories.usuario_repository import IUsuarioRepository
class AgregarFavoritoUseCase:

    def __init__(self, repo: IUsuarioRepository):
        self.repo = repo

    def ejecutar(self, user_id: str, poi_id: str):
        ok = self.repo.agregar_favorito(user_id, poi_id)

        if not ok:
            raise ValueError("No se pudo agregar el POI a favoritos.")

        return True