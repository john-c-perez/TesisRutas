from typing import List
from src.domain.entities.ruta_turistica import RutaTuristica
from src.domain.entities.ruta_poi import RutaPOI
from src.application.services.validacion_rutas_service import calcular_distancia
from src.domain.repositories.ruta_repository import IRutaTuristicaRepository
from src.domain.repositories.destino_repository import IDestinoRepository

class CrearRutaTuristicaUseCase:

    def  __init__(
            self,
            ruta_repo: IRutaTuristicaRepository,
            destino_repo: IDestinoRepository
    ):
        self.ruta_repo= ruta_repo
        self.destino_repo= destino_repo

    def execute(
            self,
            nombre: str,
            descripcion: str,
            categoria:str,
            punto_inicio_id: str,
            poi_ids: List[str]
    ) -> str:
        
        #validaciones

        if len(poi_ids) < 2:
            raise ValueError("Una ruta debe tener al menos 2 POIs.")

        if punto_inicio_id not in poi_ids:
            poi_ids = [punto_inicio_id] + poi_ids

        # --- Obtener POIs desde la BD ---
        pois = [self.destino_repo.obtener_por_id(pid) for pid in poi_ids]
        if any(p is None for p in pois):
            raise ValueError("Uno o más POIs no existen.")

        # --- Ordenar POIs basado en cercanía ---
        ordenados = self._ordenar_por_distancia(punto_inicio_id, pois)

        # Crear lista de RutaPOI
        ruta_pois = []
        for idx, poi in enumerate(ordenados):
            ruta_pois.append(
                RutaPOI(
                    poi_id=poi["_id"],
                    order=idx
                )
            )

        # Crear entidad final
        ruta = RutaTuristica(
            nombre=nombre,
            descripcion=descripcion,
            categoria=categoria,
            puntos=ruta_pois
        )

        # --- Guardar en repo ---
        return self.ruta_repo.crear(ruta)

    # -----------------------
    #   MÉTODO INTERNO
    # -----------------------
    def _ordenar_por_distancia(self, inicio_id, pois_docs):
        """Ordena los POIs automáticamente según cercanía geográfica."""

        # Buscar el POI de inicio
        inicio = next(p for p in pois_docs if p["_id"] == inicio_id)

        restantes = [p for p in pois_docs if p["_id"] != inicio_id]
        orden = [inicio]

        actual = inicio
        while restantes:
            # Haversine (o distancia simple)
            siguientes = sorted(
                restantes,
                key=lambda p: calcular_distancia(
                    actual["coordenadas"]["latitud"],
                    actual["coordenadas"]["longitud"],
                    p["coordenadas"]["latitud"],
                    p["coordenadas"]["longitud"]
                )
            )

            siguiente = siguientes[0]
            orden.append(siguiente)
            restantes.remove(siguiente)
            actual = siguiente

        return orden