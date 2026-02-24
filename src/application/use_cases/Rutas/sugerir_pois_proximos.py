from typing import List
from src.domain.repositories.destino_repository import IDestinoRepository
from src.application.services.validacion_rutas_service import calcular_distancia


class SugerirPOIsProximos:

    def __init__(self, destino_repo: IDestinoRepository):
        self.destino_repo = destino_repo

    def execute(self, poi_actual_id: str, seleccionados: List[str], limite: int = 5):
        """
        Devuelve sugerencias de POIs cercanos al POI actual,
        excluyendo los ya seleccionados.
        """

        # Obtener el POI actual desde Mongo
        actual = self.destino_repo.obtener_por_id(poi_actual_id)
        if not actual:
            return []

        lat1 = actual["coordenadas"]["latitud"]
        lon1 = actual["coordenadas"]["longitud"]

        # Obtener POIs no seleccionados
        todos = self.destino_repo.obtener_todos()
        candidatos = [p for p in todos if str(p["_id"]) not in seleccionados]

        distancias = []

        for p in candidatos:
            coords = p["coordenadas"]
            lat2 = coords["latitud"]
            lon2 = coords["longitud"]

            d = calcular_distancia(lat1, lon1, lat2, lon2)

            distancias.append({
                "id": str(p["_id"]),
                "nombre": p["nombre"],
                "ubicacion": p["ubicacion"],
                "importancia": p["importancia"],
                "anio_construccion": p["anio_construccion"],
                "funcion": p.get("funcion"),
                "coordenadas": p["coordenadas"],
                "multimedia": p.get("multimedia", []),
                "distancia_km": d
            })

        # Ordenar por distancia
        distancias.sort(key=lambda x: x["distancia_km"])

        # Devolver los más cercanos
        return distancias[:limite]