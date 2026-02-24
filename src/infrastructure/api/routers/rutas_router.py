from fastapi import APIRouter, Depends, HTTPException
from typing import List
from src.application.use_cases.Rutas.crear_ruta_turistica import CrearRutaTuristicaUseCase
from src.application.use_cases.Rutas.obtener_ruta_turistica import ObtenerRutaTuristica
from src.application.use_cases.Rutas.listar_rutas_turisticas import ListarRutasTuristicas
from src.application.use_cases.Rutas.eliminar_ruta_turistica import EliminarRutaTuristica
from src.application.use_cases.Rutas.generar_ruta_desde_poi import GenerarRutaDesdePOI
from src.application.use_cases.Rutas.actualizar_ruta_turistica import ActualizarRutaTuristicaUseCase
from src.application.use_cases.Rutas.sugerir_pois_proximos import SugerirPOIsProximos
from src.infrastructure.database.ruta_repository_impl import RutaTuristicaRepositoryImpl
from src.domain.entities.ruta_turistica import RutaTuristica
from src.domain.entities.ruta_poi import RutaPOI
from src.infrastructure.database.mongo_config import get_database
from src.infrastructure.database.destino_repository_impl import DestinoRepositoryImpl
from src.infrastructure.security.jwt_utils import require_admin, require_editor

router = APIRouter(prefix="/rutas", tags=["Rutas Turísticas"])


# Dependency
def get_repository(db = Depends(get_database)):
    return RutaTuristicaRepositoryImpl(db)

def get_destino_repository(db = Depends(get_database)):
    return DestinoRepositoryImpl(db)

# ---------------------------------------------
# 1) CREAR RUTA
# ---------------------------------------------
@router.post("/crear", summary="Crear una nueva ruta turística")
def crear_ruta(data: dict, repo: RutaTuristicaRepositoryImpl = Depends(get_repository), destino_repo=  Depends(get_destino_repository), editor= Depends(require_editor)):
    
    use_case = CrearRutaTuristicaUseCase(repo, destino_repo)

    nombre = data["nombre"]
    descripcion = data.get("descripcion", "")
    categoria = data.get("categoria", "")
    pois = data.get("pois", [])
    punto_inicio_id = pois[0]["poi_id"] if pois else None
    poi_ids = [p["poi_id"] for p in pois]

    ruta_id = use_case.execute(nombre, descripcion, categoria, punto_inicio_id, poi_ids)

    return {"ruta_id": ruta_id}


# ---------------------------------------------
# 2) OBTENER RUTA POR ID
# ---------------------------------------------
@router.get("/{ruta_id}", summary="Obtener una ruta turística por ID")
def obtener_ruta(ruta_id: str, repo: RutaTuristicaRepositoryImpl = Depends(get_repository)):

    use_case = ObtenerRutaTuristica(repo)
    ruta = use_case.execute(ruta_id)

    if not ruta:
        raise HTTPException(status_code=404, detail="Ruta no encontrada")

    return ruta


# ---------------------------------------------
# 3) LISTAR TODAS LAS RUTAS
# ---------------------------------------------
@router.get("/", summary="Listar todas las rutas turísticas")
def listar_rutas(repo: RutaTuristicaRepositoryImpl = Depends(get_repository)):

    use_case = ListarRutasTuristicas(repo)
    rutas = use_case.execute()
    return rutas


# ---------------------------------------------
# 4) ELIMINAR RUTA
# ---------------------------------------------
@router.delete("/{ruta_id}", summary="Eliminar ruta turística")
def eliminar_ruta(ruta_id: str, repo: RutaTuristicaRepositoryImpl = Depends(get_repository), editor= Depends(require_editor)):

    use_case = EliminarRutaTuristica(repo)
    ok = use_case.execute(ruta_id)

    if not ok:
        raise HTTPException(status_code=404, detail="Ruta no encontrada o no eliminada")

    return {"mensaje": "Ruta eliminada correctamente"}


# ---------------------------------------------
# 5) GENERAR RUTA DESDE POI (IA básica)
# ---------------------------------------------
@router.post("/generar-desde-poi", summary="Genera automáticamente una ruta a partir de un POI inicial")
def generar_ruta_desde_poi(data: dict, destino_repository: DestinoRepositoryImpl = Depends(get_destino_repository)):

    poi_id_inicial = data["poi_id"]
    use_case = GenerarRutaDesdePOI(destino_repository)
    ruta_generada = use_case.execute(poi_id_inicial)

    return ruta_generada  # ya viene como dict


# ---------------------------------------------
# 6) ACTUALIZAR RUTA
# ---------------------------------------------
@router.put("/{ruta_id}", summary="Actualizar una ruta turística")
def actualizar_ruta( ruta_id: str, data: dict, repo: RutaTuristicaRepositoryImpl = Depends(get_repository), editor= Depends(require_editor)):

    use_case = ActualizarRutaTuristicaUseCase(repo)

    puntos = [
        RutaPOI(
            poi_id=p["poi_id"],
            order=p.get("order", idx)
        )
        for idx, p in enumerate(data.get("pois", []))
    ]

    ruta_actualizada = RutaTuristica(
        nombre=data["nombre"],
        descripcion=data.get("descripcion", ""),
        categoria=data.get("categoria", ""),
        puntos=puntos
    )

    ok = use_case.execute(ruta_id, ruta_actualizada)

    if not ok:
        raise HTTPException(status_code=404, detail="Ruta no encontrada o no actualizada")

    return {"mensaje": "Ruta actualizada correctamente"}


# ---------------------------------------------
# 7) SUGERIR SIGUIENTE POI
# ---------------------------------------------
@router.post("/sugerencias", summary="Sugerir el siguiente POI para completar la ruta")
def sugerir_siguiente_poi(data: dict, destino_repository: DestinoRepositoryImpl = Depends(get_destino_repository)):

    # Extraer campos del body
    poi_actual_id = data.get("actual")
    seleccionados = data.get("seleccionados", [])

    # Validaciones mínimas
    if poi_actual_id is None:
        return {"error": "Debes enviar el campo 'actual' en el body"}

    if not isinstance(seleccionados, list):
        return {"error": "'seleccionados' debe ser una lista"}

    # Ejecutar use case
    use_case = SugerirPOIsProximos(destino_repository)
    sugerencias = use_case.execute(poi_actual_id, seleccionados)

    return {
        "actual": poi_actual_id,
        "seleccionados": seleccionados,
        "sugerencias": sugerencias
    }
