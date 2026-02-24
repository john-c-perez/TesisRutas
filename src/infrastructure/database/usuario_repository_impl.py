from src.domain.entities.usuario import Usuario
from src.domain.repositories.usuario_repository import IUsuarioRepository
from bson import ObjectId
from typing import Optional, List
class UsuarioRepositoryImpl(IUsuarioRepository):

    def __init__(self, db):
        self.collection = db["usuarios"]

    def crear(self, usuario: Usuario) -> Usuario:
        data = usuario.__dict__.copy()
        data.pop("id")
        result=self.collection.insert_one(data)
        usuario.id = str(result.inserted_id)
        return usuario

    def obtener_por_email(self, email: str):
        doc = self.collection.find_one({"email": email})
        return self._documento_a_usuario(doc)

    def obtener_por_id(self, user_id: str):
        try:
            oid = ObjectId(user_id)
        except:
            return None  # Si no es un ObjectId válido
        doc = self.collection.find_one({"_id": oid})
        return self._documento_a_usuario(doc)

    def actualizar(self, usuario: Usuario):
        uid = ObjectId(usuario.id)

        data = usuario.__dict__.copy()
        data.pop("id")  # No se actualiza el ID

        self.collection.update_one({"_id": uid}, {"$set": data})

        return usuario

    def _documento_a_usuario(self, doc):
        if not doc:
            return None

        return Usuario(
            id=str(doc["_id"]),
            nombre=doc["nombre"],
            email=doc["email"],
            password_hash=doc["password_hash"],
            rol=doc["rol"],
            favoritos=doc.get("favoritos", []),
            rutas_recorridas=doc.get("rutas_recorridas", []),
            pois_visitados=doc.get("pois_visitados", []),
            fecha_creacion=doc.get("fecha_creacion"),
        )
    
    def eliminar(self, user_id: str) -> Optional[Usuario]:
        try:
            oid = ObjectId(user_id)
        except:
            return None
        
        doc = self.collection.find_one_and_delete({"_id": oid})
        if not doc:
            return None
        
        return Usuario(**self._map_doc(doc))
    
    def listar(self) -> List[Usuario]:
        docs = self.collection.find()
        return [Usuario(**self._map_doc(doc)) for doc in docs]
    
    # --------------------------
    # FAVORITOS
    # --------------------------

    def agregar_favorito(self, user_id: str, poi_id: str) -> bool:
        result = self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$addToSet": {"favoritos": poi_id}}
        )
        return result.modified_count > 0

    def quitar_favorito(self, user_id: str, poi_id: str) -> bool:
        result = self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$pull": {"favoritos": poi_id}}
        )
        return result.modified_count > 0
    
    def registrar_poi_visitado(self, user_id: str, poi_id: str) -> bool:
        result = self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$addToSet": {"pois_visitados": poi_id}}
        )
        return result.modified_count > 0
    
    def registrar_ruta_recorrida(self, user_id: str, ruta: dict) -> bool:
        result = self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$push": {"rutas_recorridas": ruta}}
        )
        return result.modified_count > 0
    
    # MAPEAR DOCUMENTO DE MONGO A ENTIDAD
    def _map_doc(self, doc: dict) -> dict:
        mapped = doc.copy()
        mapped["id"] = str(mapped["_id"])
        mapped.pop("_id", None)
        return mapped