from fastapi import APIRouter, HTTPException, Depends
from typing import Optional

from src.infrastructure.database.mongo_config import get_database
from src.infrastructure.database.usuario_repository_impl import UsuarioRepositoryImpl

from src.application.use_cases.users.Actualizar_usuario import ActualizarUsuarioUseCase
from src.infrastructure.security.jwt_utils import get_current_user
from src.infrastructure.security.jwt_utils import require_admin, require_editor, require_user
from src.application.use_cases.users.listar_usuarios import ListarUsuarios
from src.application.use_cases.users.agregar_favorito import AgregarFavoritoUseCase
from src.application.use_cases.users.eliminar_usuario import EliminarUsuario
from src.application.use_cases.users.quitar_favorito import QuitarFavorito
from src.application.use_cases.users.registrar_poi_visitado import RegistrarPoiVisitado
from src.application.use_cases.users.registrar_ruta_recorrida import RegistrarRutaRecorridaUseCase
from src.application.use_cases.users.asignar_rol_admin_only import AsignarRol
router = APIRouter(prefix="/usuarios", tags=["Usuarios"])

db = get_database()
usuario_repo = UsuarioRepositoryImpl(db)
actualizar_uc = ActualizarUsuarioUseCase(usuario_repo)


@router.get("/me")
def get_me(token_data = Depends(get_current_user)):
    """Devuelve los datos del usuario autenticado."""
    return {
        "id": token_data.id,
        "nombre": token_data.nombre,
        "email": token_data.email,
        "rol": token_data.rol
    }

@router.put("/actualizar/{user_id}")
def actualizar_usuario(
    user_id: str,
    data: dict,
    token_data = Depends(get_current_user)   # JWT obligatorio
):
    """
    Actualiza un usuario parcial sin necesidad de un BaseModel.
    """

    # Permisos:
    # - El propio usuario puede actualizarse
    # - Solo un admin puede actualizar a otros
    if token_data.id != user_id and token_data.rol != "admin":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para actualizar este usuario."
        )
    
    # Extrae datos opcionales del body
    nombre = data.get("nombre")
    email = data.get("email")
    password = data.get("password")
    if token_data.rol == "admin":
        rol = data.get("rol")
    else:
        rol="visitante"

    try:
        usuario_actualizado = actualizar_uc.execute(
            user_id=user_id,
            nombre=nombre,
            email=email,
            password=password,
            rol=rol
        )

        return {
            "message": "Usuario actualizado correctamente.",
            "usuario": {
                "nombre": usuario_actualizado.nombre,
                "email": usuario_actualizado.email,
                "rol": usuario_actualizado.rol
            }
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
@router.get("/listar", dependencies=[Depends(require_admin)])
def listar_usuarios(db=Depends(get_database)):
    repo = UsuarioRepositoryImpl(db)
    uc = ListarUsuarios(repo)
    return [u.__dict__ for u in uc.ejecutar()]

@router.get("/porid/{user_id}")
def obtener_usuario(user_id: str, db=Depends(get_database), user=Depends(require_user)):

    # El dueño puede ver su info, admin puede ver todo
    if user.id != user_id and user.rol != "admin":
        raise HTTPException(status_code=403, detail="No autorizado")

    repo = UsuarioRepositoryImpl(db)
    usuario = repo.obtener_por_id(user_id)

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    return usuario.__dict__

@router.delete("/borrar/{user_id}", dependencies=[Depends(require_admin)])
def eliminar_usuario(user_id: str, db=Depends(get_database)):
    repo = UsuarioRepositoryImpl(db)
    uc = EliminarUsuario(repo)

    try:
        usuario = uc.ejecutar(user_id)
        return {"message": "Usuario eliminado", "usuario": usuario.__dict__}

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    
@router.post("/{user_id}/favoritosPOI")
def agregar_favorito(
    user_id: str,
    poi_id: str,
    db=Depends(get_database),
    user=Depends(require_user)
):

    if user.id != user_id and user.rol != "admin":
        raise HTTPException(status_code=403, detail="No puedes modificar este usuario")

    repo = UsuarioRepositoryImpl(db)
    uc = AgregarFavoritoUseCase(repo)

    try:
        uc.ejecutar(user_id, poi_id)
        return {"message": "POI agregado a favoritos"}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
@router.delete("/{user_id}/favoritosPOI/{poi_id}")
def quitar_favorito(
    user_id: str,
    poi_id: str,
    db=Depends(get_database),
    user=Depends(require_user)
):

    if user.id != user_id and user.rol != "admin":
        raise HTTPException(status_code=403, detail="No puedes modificar este usuario")

    repo = UsuarioRepositoryImpl(db)
    uc = QuitarFavorito(repo)

    try:
        uc.ejecutar(user_id, poi_id)
        return {"message": "POI eliminado de favoritos"}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    

@router.post("/{user_id}/visitados")
def registrar_visitado(
    user_id: str,
    poi_id: str,
    db=Depends(get_database),
    user=Depends(require_user)
):

    if user.id != user_id and user.rol != "admin":
        raise HTTPException(status_code=403, detail="No autorizado")

    repo = UsuarioRepositoryImpl(db)
    uc = RegistrarPoiVisitado(repo)

    try:
        uc.ejecutar(user_id, poi_id)
        return {"message": "POI registrado como visitado"}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    

@router.post("/{user_id}/rutasRegister")
def registrar_ruta(
    user_id: str,
    ruta: dict,
    db=Depends(get_database),
    user=Depends(require_user)
):

    if user.id != user_id and user.rol != "admin":
        raise HTTPException(status_code=403, detail="No autorizado")

    repo = UsuarioRepositoryImpl(db)
    uc = RegistrarRutaRecorridaUseCase(repo)

    try:
        uc.ejecutar(user_id, ruta)
        return {"message": "Ruta registrada correctamente"}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
@router.patch("/{user_id}/rol", dependencies=[Depends(require_admin)])
def asignar_rol(user_id: str, data: dict, db=Depends(get_database)):
    try:
        nuevo_rol = data.get("rol")
        if not nuevo_rol:
            raise HTTPException(status_code=400, detail="Debes enviar el campo 'rol'.")

        repo = UsuarioRepositoryImpl(db)
        use_case = AsignarRol(repo)
        usuario = use_case.ejecutar(user_id, nuevo_rol)

        return {
            "message": "Rol actualizado correctamente",
            "user_id": usuario.id,
            "nuevo_rol": usuario.rol,
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=500, detail="Error interno: " + str(e))