from abc import ABC, abstractmethod
from typing import List, Optional
from src.domain.entities.destino import Destino

class IDestinoRepository(ABC):

    @abstractmethod
    def crear_destino(self, destino: Destino) -> str:
        """Guarda un nuevo destino en la base de datos."""
        pass

    @abstractmethod
    def obtener_todos(self) -> List[dict]:
        """Devuelve todos los destinos activos."""
        pass

    @abstractmethod
    def obtener_por_id(self, id: str) -> Optional[dict]:
        """Devuelve un destino por su ID."""
        pass

    @abstractmethod
    def actualizar_destino(self, id: str, data: dict) -> bool:
        """actualizar destinos por ID."""
        pass

    @abstractmethod
    def cambiar_estado(self, id: str) -> bool:
        """cambiar estado inactivo o eliminar un destino por su ID."""
        pass

    @abstractmethod
    def eliminar_destino_fisico(self, id: str) -> bool:
        """Elimina completamente un destino de la base de datos."""
        pass

    @abstractmethod
    def agregar_multimedia(self, id: str, archivos: List[dict]) -> bool:
        """agrega multimedia que viene de cloudinary base de datos."""
        pass
    @abstractmethod
    def eliminar_multimedia(self, id: str, public_id: str) -> bool:
        """elimina multimedia de la base de datos."""
        pass