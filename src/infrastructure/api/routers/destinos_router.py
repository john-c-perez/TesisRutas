from fastapi import APIRouter, HTTPException, Depends
from fastapi import UploadFile, File
from typing import List
import asyncio
import src.infrastructure.services.cloudinary_config 
import cloudinary.uploader
from src.infrastructure.database.mongo_config import get_database
from src.infrastructure.database.destino_repository_impl import DestinoRepositoryImpl
from src.application.use_cases.agregar_destino import AgregarDestinoUseCase
from src.application.use_cases.editar_destino import EditarDestinoUseCase
from src.application.use_cases.eliminar_destino import EliminarDestinoUseCase
from src.application.use_cases.cambiar_estado_destino import CambiarEstadoDestinoUseCase
from src.application.use_cases.agregar_multimedia_destino import AgregarMultimediaDestinoUseCase
from src.application.use_cases.eliminar_multimedia_destino import EliminarMultimediaDestinoUseCase
from src.domain.entities.multimedia import Multimedia
from src.infrastructure.security.jwt_utils import require_admin, require_editor, require_user

router = APIRouter(prefix="/destinos", tags=["Destinos"])

@router.post("/")
def crear_destino(data: dict, db=Depends(get_database), admin = Depends(require_admin)):
    try:
        repo = DestinoRepositoryImpl(db)
        use_case = AgregarDestinoUseCase(repo)
        destino_id = use_case.ejecutar(data)
        return {"message": "Destino creado correctamente", "id": destino_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/")
def listar_destinos(db=Depends(get_database)):
    repo = DestinoRepositoryImpl(db)
    destinos = repo.obtener_todos()
    return {"total": len(destinos), "data": destinos}

@router.put("/{id}")
def editar_destino(id: str, data: dict, db=Depends(get_database), admin = Depends(require_admin)):
    try:
        repo = DestinoRepositoryImpl(db)
        use_case = EditarDestinoUseCase(repo)
        use_case.ejecutar(id, data)
        return {"message": "Destino actualizado correctamente"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/estado/{id}")
def cambiar_estado_destino(id: str, db=Depends(get_database), editor= Depends(require_editor)):
    try:
        repo = DestinoRepositoryImpl(db)
        use_case = CambiarEstadoDestinoUseCase(repo)
        mensaje = use_case.ejecutar(id)
        return {"message": mensaje}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))    

@router.delete("/{destino_id}/force")
def eliminar_destino_fisico(destino_id: str, db=Depends(get_database), admin = Depends(require_admin)):
    repo = DestinoRepositoryImpl(db)
     # 1️⃣ Obtener el destino
    destino = repo.obtener_por_id(destino_id)
    if not destino:
        raise HTTPException(status_code=404, detail="Destino no encontrado")

    # 2️⃣ Validar que NO tenga multimedia asociada
    multimedia_actual = destino.get("multimedia", [])
    if multimedia_actual:
        raise HTTPException(
            status_code=400,
            detail="Este destino tiene archivos multimedia. Elimínelos primero antes de eliminar el destino."
        )
     # 3️⃣ Eliminar físicamente de MongoDB
    use_case = EliminarDestinoUseCase(repo)
    eliminado = use_case.eliminar_fisico(destino_id)

    if not eliminado:
        raise HTTPException(status_code=404, detail="Destino no encontrado")

    # 4️⃣ Eliminar carpeta en Cloudinary
    ruta_carpeta = f"destinations/{destino_id}"

    try:
        cloudinary.api.delete_folder(ruta_carpeta)
    except Exception as e:
        return {
            "message": "Destino eliminado de la base de datos, pero hubo un error al borrar la carpeta en Cloudinary.",
            "cloudinary_error": str(e)
        }

    return {
        "message": f"Destino con id {destino_id} eliminado permanentemente y carpeta Cloudinary eliminada."
    }



#Multimedia y subida a cloudinary
@router.post("/{id}/multimedia")
async def subir_multimedia_destino(
    id: str,
    files: List[UploadFile] = File(...),
    db=Depends(get_database), admin = Depends(require_admin)
):
    # Validar límite por request (1 a 3 archivos)
    if len(files) == 0 or len(files) > 3:
        raise HTTPException(
            status_code=400,
            detail="Debes subir entre 1 y 3 archivos por solicitud."
        )

    repo = DestinoRepositoryImpl(db)

    # Obtener destino
    destino = repo.obtener_por_id(id)
    if not destino:
        raise HTTPException(status_code=404, detail="Destino no encontrado o no activo")

    multimedia_actual = destino.get("multimedia", [])
    total_actual = len(multimedia_actual)

    # Validar límite global de 10 archivos
    if total_actual >= 10:
        raise HTTPException(
            status_code=400,
            detail="El destino ya tiene el máximo permitido de 10 archivos multimedia."
        )

    if total_actual + len(files) > 10:
        raise HTTPException(
            status_code=400,
            detail=f"Solo puedes subir {10 - total_actual} archivos adicionales."
        )
    
    # SUBIR A CLOUDINARY
    resultados_cloudinary = []
    public_ids_subidos = []
    try:
        async def upload_async(file: UploadFile):
            file_bytes = await file.read()
            return await asyncio.to_thread(
                cloudinary.uploader.upload,
                file_bytes,
                folder=f"destinations/{id}",
                resource_type="auto"
            )

        resultados_cloudinary = await asyncio.gather(*[
            upload_async(file) for file in files
        ])

        # Guardar public_ids para posible rollback
        public_ids_subidos = [r.get("public_id") for r in resultados_cloudinary]

        # USAR EL USE CASE
        use_case = AgregarMultimediaDestinoUseCase(repo)
        archivos_guardados = []
        for data in resultados_cloudinary:
            tipo = data.get("resource_type")

            # Crear objeto multimedia
            item = Multimedia(
                destino_id=id,
                url=data.get("secure_url"),
                public_id=data.get("public_id"),
                tipo=tipo,
                formato=data.get("format"),
                tamanio_bytes=data.get("bytes"),
                anchura=data.get("width"),
                altura=data.get("height"),
                duracion=data.get("duration") if tipo == "video" else None
            )

            await use_case.execute(
                destino_id=id,
                url=item.url,
                public_id=item.public_id,
                tipo=item.tipo,
                formato=item.formato,
                tamanio_bytes=item.tamanio_bytes,
                duracion=item.duracion
            )

            archivos_guardados.append(item.to_dict())
        nuevo_total = total_actual + len(archivos_guardados)
        
    except Exception as e:
        # ⚠️ ROLLBACK: eliminar lo subido a Cloudinary
        for pid in public_ids_subidos:
            try:
                cloudinary.uploader.destroy(pid)  # auto detecta si es image o video
            except:
                pass  # no queremos bloquear el rollback por un error menor

        raise HTTPException(
            status_code=500,
            detail=f"Error al guardar multimedia, las subidas fueron revertidas. Detalle: {str(e)}"
        )

    return {
        "message": "Multimedia agregada correctamente",
        "total_actual": nuevo_total,
        "archivos": archivos_guardados
    }



@router.delete("/{id}/multimedia") #debemos colocar como query param el public_id
async def eliminar_multimedia_destino(
    id: str,
    public_id: str,
    db=Depends(get_database), admin = Depends(require_admin)
):
    repo = DestinoRepositoryImpl(db)
    
    # 1. Validar que el destino exista
    destino = repo.obtener_por_id(id)
    if not destino:
        raise HTTPException(status_code=404, detail="Destino no encontrado o no activo")

    multimedia_actual = destino.get("multimedia", [])
    if not multimedia_actual:
        raise HTTPException(status_code=400, detail="El destino no tiene archivos multimedia.")

    # 2. Validar que ese public_id exista
    archivo = next((m for m in multimedia_actual if m["public_id"] == public_id), None)
    if not archivo:
        raise HTTPException(status_code=404, detail="El archivo multimedia no existe en este destino.")

    # Obtener tipo para borrado correcto (image / video)
    tipo_cloudinary = archivo.get("tipo", "image")

    # 3. Eliminar de MongoDB usando Use Case
    use_case = EliminarMultimediaDestinoUseCase(repo)
    eliminado_db = await use_case.execute(id, public_id)

    if not eliminado_db:
        raise HTTPException(
            status_code=500,
            detail="No se pudo eliminar el archivo de la base de datos."
        )

    # 4. Intentar eliminar de Cloudinary
    try:
        cloudinary.uploader.destroy(public_id, resource_type=tipo_cloudinary)
    except Exception as e:
        # En este caso se eliminó de la BD pero falló Cloudinary
        # Es aceptable, solo notificamos
        return {
            "message": "Archivo eliminado solo de la base de datos. Error al borrar de Cloudinary.",
            "error_cloudinary": str(e)
        }

    return {
        "message": "Multimedia eliminada correctamente",
        "public_id": public_id
    }