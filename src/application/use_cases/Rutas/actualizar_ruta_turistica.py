from typing import Optional, List
from src.domain.entities.ruta_turistica import RutaTuristica
from src.domain.entities.ruta_poi import RutaPOI
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository

class ActualizarRutaTuristicaUseCase:
    def __init__(self, repository: IRutaTuristicaRepository):
        self.repository = repository

    def execute(self, ruta_id: str, ruta_actualizada: RutaTuristica) -> bool:
        # Validar existencia
        existente = self.repository.obtener_por_id(ruta_id)
        if not existente:
            raise ValueError("La ruta turística no existe")

        # Persistir cambios
        return self.repository.actualizar(ruta_id, ruta_actualizada)