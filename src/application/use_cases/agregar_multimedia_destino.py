from typing import Optional
from src.domain.entities.multimedia import Multimedia
from src.domain.repositories.destino_repository import IDestinoRepository


class AgregarMultimediaDestinoUseCase:
    def __init__(self, destino_repository: IDestinoRepository):
        self.destino_repository = destino_repository

    async def execute(
        self,
        destino_id: str,
        url: str,
        public_id: str,
        tipo: str,
        formato: Optional[str] = None,
        tamanio_bytes: Optional[int] = None,
        duracion: Optional[float] = None
    ):
        # Crear objeto multimedia
        nuevo_item = Multimedia(
            destino_id= destino_id,
            url=url,
            public_id=public_id,
            tipo=tipo,
            formato=formato,
            tamanio_bytes=tamanio_bytes,
            duracion=duracion
        )

        # Convertir a dict y enviarlo como lista
        destino_actualizado = self.destino_repository.agregar_multimedia(
            destino_id,
            [nuevo_item.to_dict()]
        )

        return destino_actualizado