from bson import ObjectId
from src.domain.entities.multimedia import Multimedia
from src.domain.repositories.multimedia_repository import IMultimediaRepository
from src.infrastructure.services.cloudinary_config import uploader

class MultimediaRepositoryImpl(IMultimediaRepository):
    def __init__(self, db):
        self.collection = db["multimedia"]

    def crear_multimedia(self, multimedia: Multimedia) -> str:
        data = multimedia.to_dict()
        if data["_id"] is None:
            del data["_id"]
        result = self.collection.insert_one(data)
        return str(result.inserted_id)

    def obtener_por_destino(self, destino_id: str):
        items = list(self.collection.find({"destino_id": destino_id, "activo": True}))
        for i in items:
            i["_id"] = str(i["_id"])
        return items

    def obtener_por_id(self, id: str):
        item = self.collection.find_one({"_id": ObjectId(id)})
        if item:
            item["_id"] = str(item["_id"])
        return item