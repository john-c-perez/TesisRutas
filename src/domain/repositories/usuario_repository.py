from abc import ABC, abstractmethod
from typing import Optional
from src.domain.entities.usuario import Usuario


class IUsuarioRepository(ABC):

    @abstractmethod
    def crear(self, usuario: Usuario) -> Usuario:
        pass

    @abstractmethod
    def obtener_por_email(self, email: str) -> Optional[Usuario]:
        pass

    @abstractmethod
    def obtener_por_id(self, user_id: str) -> Optional[Usuario]:
        pass

    @abstractmethod
    def actualizar(self, usuario: Usuario) -> Usuario:
        pass

    @abstractmethod
    def eliminar(self, user_id: str) -> Optional[Usuario]:
        pass

    # ---- Favoritos ----
    @abstractmethod
    def agregar_favorito(self, user_id: str, poi_id: str) -> bool:
        pass

    @abstractmethod
    def quitar_favorito(self, user_id: str, poi_id: str) -> bool:
        pass

    # ---- POIs visitados ----
    @abstractmethod
    def registrar_poi_visitado(self, user_id: str, poi_id: str) -> bool:
        pass

    # ---- Rutas recorridas ----
    @abstractmethod
    def registrar_ruta_recorrida(self, user_id: str, ruta: dict) -> bool:
        """
        ruta es un dict porque tú no usamos BaseModel.
        Ejemplo:
        {
            "poi_ids": [...],
            "distancia": 1500,
            "duracion": 600
        }
        """
        pass