from bson import ObjectId
from src.domain.entities.destino import Destino
from src.domain.repositories.destino_repository import IDestinoRepository

class DestinoRepositoryImpl(IDestinoRepository):
    def __init__(self, db):
        self.collection = db["sitios_patrimoniales"]

    def crear_destino(self, destino: Destino) -> str:
        data = destino.to_dict()
        if data["_id"] is None:
            del data["_id"]
        result = self.collection.insert_one(data)
        return str(result.inserted_id)

    def obtener_todos(self):
        destinos = list(self.collection.find({"activo": True}))
        for d in destinos:
            d["_id"] = str(d["_id"])
        return destinos

    def obtener_por_id(self, id: str):
        destino = self.collection.find_one({"_id": ObjectId(id)})
        if destino:
            destino["_id"] = str(destino["_id"])
        return destino
    
    def actualizar_destino(self, id: str, data: dict) -> bool:
        """Actualiza un destino existente en MongoDB."""
        update_data = {k: v for k, v in data.items() if v is not None}

        if "coordenadas" in update_data:
            # Aseguramos que se guarde como subdocumento
            update_data["coordenadas"] = {
                "latitud": update_data["coordenadas"]["latitud"],
                "longitud": update_data["coordenadas"]["longitud"]
            }

        result = self.collection.update_one(
            {"_id": ObjectId(id), "activo": True},
            {"$set": update_data}
        )

        return result.modified_count > 0
    
    def cambiar_estado(self, id: str) -> bool:
        destino = self.collection.find_one({"_id": ObjectId(id)})
        if not destino:
            return False

        nuevo_estado = not destino.get("activo", True)
        result = self.collection.update_one(
            {"_id": ObjectId(id)},
            {"$set": {"activo": nuevo_estado}}
        )

        return result.modified_count > 0
    
    def eliminar_destino_fisico(self, id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(id)})
        return result.deleted_count > 0
    
    def agregar_multimedia(self, id: str, archivos: list) -> bool:
        """Agrega uno o varios archivos multimedia a un destino."""
        result = self.collection.update_one(
            {"_id": ObjectId(id), "activo": True},
            {"$push": {"multimedia": {"$each": archivos}}}
        )
        return result.modified_count > 0
    
    def eliminar_multimedia(self, id: str, public_id: str) -> bool:
        """Elimina un archivo multimedia del destino por su public_id."""
        result = self.collection.update_one(
            {"_id": ObjectId(id), "activo": True},
            {"$pull": {"multimedia": {"public_id": public_id}}}
        )
        return result.modified_count > 0