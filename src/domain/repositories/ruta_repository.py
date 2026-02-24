from abc import ABC, abstractmethod
from typing import List, Optional
from src.domain.entities.ruta_turistica import RutaTuristica


class IRutaTuristicaRepository(ABC):

    @abstractmethod
    def crear(self, ruta: RutaTuristica) -> str:
        """Crea una nueva ruta turística y devuelve su ID"""
        pass

    @abstractmethod
    def obtener_por_id(self, ruta_id: str) -> Optional[RutaTuristica]:
        """Obtiene la ruta turística por su ID (solo datos de la ruta, no POIs resueltos)"""
        pass

    @abstractmethod
    def listar(self) -> List[RutaTuristica]:
        """Lista todas las rutas turísticas"""
        pass

    @abstractmethod
    def actualizar(self, ruta_id: str, ruta: RutaTuristica) -> bool:
        """Actualiza una ruta existente"""
        pass

    @abstractmethod
    def eliminar(self, ruta_id: str) -> bool:
        """Elimina una ruta por su ID"""
        pass

    # -------------------------
    # Métodos adicionales claves
    # -------------------------

    @abstractmethod
    def obtener_con_pois(self, ruta_id: str) -> Optional[dict]:
        """
        Devuelve la ruta + datos completos de cada POI.
        Esto evita hacer 10 llamadas si hay 10 POI.
        Ideal para vista del mapa.
        """
        pass

    @abstractmethod
    def listar_con_pois(self) -> List[dict]:
        """
        Lista todas las rutas e incluye detalles completos de cada POI.
        """
        pass