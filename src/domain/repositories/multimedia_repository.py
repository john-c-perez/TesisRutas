from abc import ABC, abstractmethod
from typing import List, Optional
from src.domain.entities.multimedia import Multimedia


class IMultimediaRepository(ABC):

    @abstractmethod
    def crear_multimedia(self, multimedia: Multimedia) -> str:
        pass

    @abstractmethod
    def obtener_por_destino(self, destino_id: str) -> List[dict]:
        pass

    @abstractmethod
    def obtener_por_id(self, id: str) -> Optional[dict]:
        pass

    @abstractmethod
    def editar_multimedia(self, id: str, multimedia: Multimedia) -> bool:
        """
        Edita los datos de un registro multimedia sin cambiar el archivo físico.
        """
        pass

    @abstractmethod
    def cambiar_estado(self, id: str, activo: bool) -> bool:
        """
        Activa o desactiva un archivo multimedia.
        Reemplaza a los métodos 'activar' y 'desactivar'.
        """
        pass

    @abstractmethod
    def eliminar_fisico(self, id: str) -> bool:
        """
        Elimina el archivo multimedia de la plataforma externa (Cloudinary).
        Además debe reflejar el cambio en la base de datos.
        """
        pass