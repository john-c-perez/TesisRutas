from typing import List, Optional
from src.application.services.validacion_rutas_service import calcular_distancia

from src.domain.entities.ruta_turistica import RutaTuristica, RutaPOI
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository
from src.domain.repositories.destino_repository import IDestinoRepository


class GenerarRutaDesdePOI:
    """
    Genera una ruta ordenando los POIs por cercanía.
    No guarda, solo construye el objeto RutaTuristica.
    """
    def __init__(self, destino_repository: IDestinoRepository):
        self.destino_repository = destino_repository

    # ----------- MÉTODO PRINCIPAL -----------
    def execute(self, poi_id: str, cantidad: int = 5) -> Optional[RutaTuristica]:
        """
        Genera una ruta recomendada desde un POI base.
        - poi_id: ID del sitio inicial
        - cantidad: cuantos POIs adicionales incluir
        """
        # 1. Obtener POI inicial
        poi_inicial = self.destino_repository.obtener_por_id(poi_id)
        
        if not poi_inicial:
            return None

        lat1 = poi_inicial["coordenadas"]["latitud"]
        lon1 = poi_inicial["coordenadas"]["longitud"]

        # 2. Obtener todos los POIs
        todos = self.destino_repository.obtener_todos()
        otros = [p for p in todos if p["_id"] != poi_id and p["activo"]]

        # 3. Calcular distancias
        distancias = []
        for poi in otros:
            lat2 = poi["coordenadas"]["latitud"]
            lon2 = poi["coordenadas"]["longitud"]

            d = calcular_distancia(lat1, lon1, lat2, lon2)

            distancias.append({
                "poi": poi,
                "distancia": d
            })

        # 4. Ordenar por distancia
        distancias.sort(key=lambda x: x["distancia"])

        # 5. Seleccionar los N más cercanos
        seleccionados = distancias[:cantidad]

        # 6. Convertir a RutaPOI ordenados
        pois_ruta = []

        # primero el inicial
        pois_ruta.append({
            "poi_id": poi_inicial["_id"],
            "order": 0,
            "nombre": poi_inicial.get("nombre")
        })

        # luego los demás
        for idx, item in enumerate(seleccionados, start=1):
            p = item["poi"]

            pois_ruta.append({
                "poi_id": str(p["_id"]),
                "order": idx,
                "nombre": p.get("nombre")
            })

        # 7. Crear la ruta turística sin guardar
        ruta = RutaTuristica(
            nombre=f"Ruta recomendada desde {poi_inicial['nombre']}",
            descripcion="Ruta ordenada automáticamente por cercanía geográfica.",
            categoria="",
            puntos=pois_ruta
        )

        return ruta