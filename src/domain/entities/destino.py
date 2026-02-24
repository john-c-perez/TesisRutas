from datetime import datetime
from typing import Optional
from src.domain.value_objects.coordenadas import Coordenadas


class Destino:
    """
    Entidad de dominio que representa un sitio patrimonial o destino turístico.
    """

    def __init__(
        self,
        nombre: str,
        ubicacion: str,
        importancia: str,
        coordenadas: Coordenadas,
        anio_construccion: list[int],
        arquitecto: Optional[str] = None,
        area_construccion: Optional[float] = None,
        funcion: Optional[str] = None,
        multimedia: Optional[list[dict]] = None,
        id: Optional[str] = None,
        fecha_creacion: Optional[datetime] = None,
        activo: bool = True
    ):
        # Campos obligatorios
        self.nombre = nombre.strip()
        self.ubicacion = ubicacion.strip()
        self.importancia = importancia.strip()

        if not anio_construccion or len(anio_construccion) not in (1, 2):
            raise ValueError("El año de construcción debe contener uno o dos valores válidos.")
        self.anio_construccion = anio_construccion

        # Validar coordenadas
        if not isinstance(coordenadas, Coordenadas):
            raise TypeError("coordenadas debe ser una instancia de Coordinates")
        self.coordenadas = coordenadas

        # Campos opcionales
        self.arquitecto = arquitecto
        self.area_construccion = area_construccion
        self.funcion = funcion

        # --- NUEVO ---
        # Multimedia asociada al destino (lista de imágenes/videos)
        self.multimedia = multimedia or []

        # Metadatos
        self.id = id
        self.fecha_creacion = fecha_creacion or datetime.utcnow()
        self.activo = activo

    def to_dict(self) -> dict:
        """Convierte la entidad a un diccionario listo para guardar en MongoDB."""
        return {
            "_id": self.id,
            "nombre": self.nombre,
            "ubicacion": self.ubicacion,
            "importancia": self.importancia,
            "anio_construccion": self.anio_construccion,
            "arquitecto": self.arquitecto,
            "area_construccion": self.area_construccion,
            "funcion": self.funcion,
            "coordenadas": self.coordenadas.to_dict(),
            "multimedia": self.multimedia,
            "fecha_creacion": self.fecha_creacion,
            "activo": self.activo
        }

    def __str__(self):
        return f"Destino({self.nombre}, ubicado en {self.ubicacion})"