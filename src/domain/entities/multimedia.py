from datetime import datetime
from typing import Optional


class Multimedia:
    """
    Entidad de dominio para representar una imagen o video asociado a un destino.
    """

    def __init__(
        self,
        destino_id: str,
        url: str,
        tipo: str,
        public_id: str,
        formato: Optional[str] = None,
        tamanio_bytes: Optional[int] = None,
        anchura: Optional[int] = None,
        altura: Optional[int] = None,
        id: Optional[str] = None,
        fecha_creacion: Optional[datetime] = None,
        activo: bool = True,
        duracion: Optional[float] = None
    ):
        self.destino_id = destino_id
        self.url = url
        self.tipo = tipo  # "imagen" o "video"
        self.public_id = public_id

        self.formato = formato
        self.tamanio_bytes = tamanio_bytes
        self.anchura = anchura
        self.altura = altura
        self.duracion = duracion

        self.id = id
        self.fecha_creacion = fecha_creacion or datetime.utcnow()
        self.activo = activo

    def to_dict(self) -> dict:
        return {
            "_id": self.id,
            "destino_id": self.destino_id,
            "url": self.url,
            "tipo": self.tipo,
            "public_id": self.public_id,
            "formato": self.formato,
            "tamanio_bytes": self.tamanio_bytes,
            "anchura": self.anchura,
            "altura": self.altura,
            "fecha_creacion": self.fecha_creacion,
            "activo": self.activo,
            "duracion": self.duracion,
        }

    def __str__(self):
        return f"Multimedia({self.tipo} para destino {self.destino_id})"