from src.domain.repositories.destino_repository import IDestinoRepository

class CambiarEstadoDestinoUseCase:
    def __init__(self, repository: IDestinoRepository):
        self.repository = repository

    def ejecutar(self, id: str) -> str:
        actualizado = self.repository.cambiar_estado(id)
        if not actualizado:
            raise ValueError("No se encontró el destino o no se pudo cambiar su estado.")
        return "Estado del destino actualizado correctamente"