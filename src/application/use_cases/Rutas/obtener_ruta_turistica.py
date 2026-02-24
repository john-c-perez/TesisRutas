from typing import Optional
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository

class ObtenerRutaTuristica:
    def __init__(self, ruta_repository: IRutaTuristicaRepository):
        self.ruta_repository = ruta_repository

    def execute(self, ruta_id: str) -> Optional[dict]:
        """
        Devuelve la ruta turística con sus POIs completamente resueltos.
        """
        ruta = self.ruta_repository.obtener_por_id(ruta_id)

        if ruta is None:
            return None

        # Delegamos al repo la lógica de resolver los POIs completos
        ruta_completa = self.ruta_repository.obtener_con_pois(ruta_id)

        return ruta_completa