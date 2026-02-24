from src.domain.repositories.destino_repository import IDestinoRepository
from src.domain.value_objects.coordenadas import Coordenadas

class EditarDestinoUseCase:
    def __init__(self, repository: IDestinoRepository):
        self.repository = repository

    def ejecutar(self, id: str, data: dict) -> bool:
        # Si hay coordenadas, validamos con el Value Object
        if "coordenadas" in data:
            coords = data["coordenadas"]
            data["coordenadas"] = Coordenadas(
                latitud=coords["latitud"],
                longitud=coords["longitud"]
            ).to_dict()

        actualizado = self.repository.actualizar_destino(id, data)
        if not actualizado:
            raise ValueError("No se encontró el destino o no se pudo actualizar.")
        return True
    
    