from src.domain.repositories.destino_repository import IDestinoRepository

class EliminarMultimediaDestinoUseCase:
    def __init__(self, destino_repository: IDestinoRepository):
        self.destino_repository = destino_repository

    async def execute(self, destino_id: str, public_id: str) -> bool:
        """
        Elimina un archivo multimedia del destino usando el public_id.
        """
        eliminado = self.destino_repository.eliminar_multimedia(destino_id, public_id)
        return eliminado