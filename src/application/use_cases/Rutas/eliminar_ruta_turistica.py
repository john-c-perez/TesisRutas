
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository

class EliminarRutaTuristica:
    def __init__(self, ruta_repository: IRutaTuristicaRepository):
        self.ruta_repository = ruta_repository

    def execute(self, ruta_id: str) -> bool:
        """
        Elimina una ruta turística por ID.
        Devuelve True si se eliminó correctamente, False en caso contrario.
        """
        eliminado = self.ruta_repository.eliminar(ruta_id)
        return eliminado