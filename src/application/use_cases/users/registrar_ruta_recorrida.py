from src.domain.repositories.usuario_repository import IUsuarioRepository
class RegistrarRutaRecorridaUseCase:

    def __init__(self, repo: IUsuarioRepository):
        self.repo = repo

    def ejecutar(self, user_id: str, ruta_data: dict):
        ok = self.repo.registrar_ruta_recorrida(user_id, ruta_data)

        if not ok:
            raise ValueError("No se pudo registrar la ruta recorrida.")

        return True