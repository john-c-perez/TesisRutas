from src.domain.entities.destino import Destino
from src.domain.value_objects.coordenadas import Coordenadas
from src.domain.repositories.destino_repository import IDestinoRepository

class AgregarDestinoUseCase:
    def __init__(self, repository: IDestinoRepository):
        self.repository = repository

    def ejecutar(self, data: dict) -> str:
        coordenadas = Coordenadas(
            latitud=data["coordenadas"]["latitud"],
            longitud=data["coordenadas"]["longitud"]
        )

        destino = Destino(
            nombre=data["nombre"],
            ubicacion=data["ubicacion"],
            importancia=data["importancia"],
            coordenadas=coordenadas,
            anio_construccion=data["anio_construccion"],
            arquitecto=data.get("arquitecto"),
            area_construccion=data.get("area_construccion"),
            funcion=data.get("funcion")
        )

        return self.repository.crear_destino(destino)