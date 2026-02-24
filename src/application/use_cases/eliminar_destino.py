from src.domain.repositories.destino_repository import IDestinoRepository

class EliminarDestinoUseCase:
    def __init__(self, repository: IDestinoRepository):
        self.repository = repository
    
    def eliminar_fisico(self, destino_id: str) -> bool:
        return self.repository.eliminar_destino_fisico(destino_id)