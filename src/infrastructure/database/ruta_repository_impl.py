from typing import List, Optional
from bson import ObjectId
from pymongo.database import Database
from dataclasses import asdict

from src.domain.entities.ruta_turistica import RutaTuristica, RutaPOI
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository

class RutaTuristicaRepositoryImpl(IRutaTuristicaRepository):

    def __init__(self, db: Database):
        self.collection = db["rutas_turisticas"]
        self.poi_collection = db["sitios_patrimoniales"]
    # ============================================================
    # CRUD BÁSICO
    # ============================================================

    def crear(self, ruta: RutaTuristica) -> str:
        data = asdict(ruta)
        result = self.collection.insert_one(data)
        return str(result.inserted_id)

    def obtener_por_id(self, ruta_id: str) -> Optional[RutaTuristica]:
        doc = self.collection.find_one({"_id": ObjectId(ruta_id)})

        if not doc:
            return None

        doc["id"] = str(doc["_id"])
        del doc["_id"]

        # Convertimos POIs
        pois = [
            RutaPOI(
                poi_id=p["poi_id"],
                orden=p["orden"],
                lat=p["latitud"],
                lng=p["longitud"]
            )
            for p in doc.get("pois", [])
        ]

        return RutaTuristica(

            nombre=doc["nombre"],
            descripcion=doc.get("descripcion"),
            categoria=doc.get("categoria"),
            puntos=pois
        )

    def listar(self) -> List[RutaTuristica]:
        rutas = []
        for doc in self.collection.find():
            doc["id"] = str(doc["_id"])
            del doc["_id"]

            pois = [
                RutaPOI(
                    poi_id=p["poi_id"],
                    orden=p["orden"],
                    lat=p["latitud"],
                    lng=p["longitud"]
                )
                for p in doc.get("pois", [])
            ]

            rutas.append(
                RutaTuristica(
                    id=doc["id"],
                    nombre=doc["nombre"],
                    descripcion=doc.get("descripcion"),
                    categoria=doc.get("categoria"),
                    pois=pois
                )
            )
        return rutas

    def actualizar(self, ruta_id: str, ruta: RutaTuristica) -> bool:
        data = asdict(ruta)
        result = self.collection.update_one(
            {"_id": ObjectId(ruta_id)},
            {"$set": data}
        )
        return result.modified_count > 0

    def eliminar(self, ruta_id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(ruta_id)})
        return result.deleted_count > 0

    # ============================================================
    # MÉTODOS EXTENDIDOS (OPTIMIZADOS)
    # ============================================================

    def obtener_con_pois(self, ruta_id: str) -> Optional[dict]:
        """
        Devuelve la ruta y los POIs completos en una sola respuesta.
        Ideal para la vista de mapa.
        """
        ruta = self.collection.find_one({"_id": ObjectId(ruta_id)})
        if not ruta:
            return None
        
        # ID de los POIs usados en la ruta
        poi_ids = [p["poi_id"] for p in ruta.get("puntos", [])]

            # Traemos todos los POIs de una sola vez
        pois_docs = list(self.poi_collection.find({
            "_id": {"$in": [ObjectId(i) for i in poi_ids]}
        }))

        # Indexación por ID
        pois_index = {str(p["_id"]): p for p in pois_docs}

        # Construir respuesta final con SOLO CAMPOS PERMITIDOS
        pois_resueltos = []
        for p in ruta.get("puntos", []):
            pid = p["poi_id"]
            if pid in pois_index:
                poi_doc = pois_index[pid]

                pois_resueltos.append({
                    "id": str(poi_doc["_id"]),
                    "nombre": poi_doc.get("nombre"),
                    "ubicacion": poi_doc.get("ubicacion"),
                    "arquitecto": poi_doc.get("arquitecto"),
                    "area_construccion": poi_doc.get ("area_construccion"),  
                    "importancia": poi_doc.get("importancia"),
                    "anio_construccion": poi_doc.get("anio_construccion"),
                    "funcion": poi_doc.get("funcion"),
                    "coordenadas": poi_doc.get("coordenadas"),
                    "multimedia": poi_doc.get("multimedia"),
                    # Coordenadas importantes para el mapa
                    "latitud": poi_doc.get("coordenadas", {}).get("latitud"),
                    "longitud": poi_doc.get("coordenadas", {}).get("longitud"),
                })

        return {
            "id": str(ruta["_id"]),
            "nombre": ruta.get("nombre"),
            "descripcion": ruta.get("descripcion"),
            "categoria" : ruta.get("categoria"),
            "pois": pois_resueltos
        }

    def listar_con_pois(self) -> List[dict]:
        rutas = list(self.collection.find())
        if not rutas:
            return []

        # Reunir todos los IDs de POIs de todas las rutas
        all_poi_ids = set()
        for r in rutas:
            for p in r.get("puntos", []):
                all_poi_ids.add(p["poi_id"])

        # Obtener todos los POIs en una sola operación
        pois_docs = list(self.poi_collection.find({
            "_id": {"$in": [ObjectId(pid) for pid in all_poi_ids]}
        }))

        # Indexar POIs por ID
        pois_index = {str(p["_id"]): p for p in pois_docs}

        rutas_resueltas = []

        for ruta in rutas:
            ruta_id_str = str(ruta["_id"])

            pois_resueltos = []
            for p in ruta.get("puntos", []):
                pid = p["poi_id"]
                if pid in pois_index:
                    poi_doc = pois_index[pid]

                    pois_resueltos.append({
                        "id": str(poi_doc["_id"]),
                        "nombre": poi_doc.get("nombre"),
                        "ubicacion": poi_doc.get("ubicacion"),
                        "arquitecto": poi_doc.get("arquitecto"),
                        "area_construccion": poi_doc.get ("area_construccion"),  
                        "importancia": poi_doc.get("importancia"),
                        "anio_construccion": poi_doc.get("anio_construccion"),
                        "funcion": poi_doc.get("funcion"),
                        "coordenadas": poi_doc.get("coordenadas"),
                        "multimedia": poi_doc.get("multimedia"),
                        # Coordenadas importantes para el mapa
                        "latitud": poi_doc.get("coordenadas", {}).get("latitud"),
                        "longitud": poi_doc.get("coordenadas", {}).get("longitud"),
                    })

            rutas_resueltas.append({
                "id": ruta_id_str,
                "nombre": ruta.get("nombre"),
                "descripcion": ruta.get("descripcion"),
                "categoria" : ruta.get("categoria"),
                "pois": pois_resueltos
            })

        return rutas_resueltas