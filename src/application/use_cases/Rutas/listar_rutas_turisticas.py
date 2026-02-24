from typing import List
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository

class ListarRutasTuristicas:
    def __init__(self, ruta_repository: IRutaTuristicaRepository):
        self.ruta_repository = ruta_repository

    def execute(self) -> List[dict]:
        """
        Lista todas las rutas turísticas con sus POIs completamente resueltos.
        """
        rutas = self.ruta_repository.listar_con_pois()
        return rutas