from src.domain.repositories.usuario_repository import IUsuarioRepository
class RegistrarPoiVisitado:

    def __init__(self, repo: IUsuarioRepository):
        self.repo = repo

    def ejecutar(self, user_id: str, poi_id: str):
        ok = self.repo.registrar_poi_visitado(user_id, poi_id)

        if not ok:
            raise ValueError("No se pudo registrar el POI visitado.")

        return True