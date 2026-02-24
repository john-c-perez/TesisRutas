from fastapi import Request, HTTPException, status
from src.infrastructure.security.auth_service import auth_service
from src.infrastructure.database.mongo_config import get_database
from src.infrastructure.database.usuario_repository_impl import UsuarioRepositoryImpl

# Repositorio manual (siguiendo tu estilo actual)
db = get_database()
usuario_repo = UsuarioRepositoryImpl(db)

# ---------------------------
# EXTRAER TOKEN DEL HEADER
# ---------------------------
def extract_token_from_request(request: Request):
    auth_header = request.headers.get("Authorization")

    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token no proporcionado o inválido"
        )

    return auth_header.split(" ")[1]


# ---------------------------
# OBTENER USUARIO ACTUAL
# ---------------------------
def get_current_user(request: Request):
    token = extract_token_from_request(request)
    payload = auth_service.decode_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Token inválido o expirado"
        )

    user_id = payload.get("id")
    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Token sin ID de usuario"
        )

    usuario = usuario_repo.obtener_por_id(user_id)
    if not usuario:
        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )

    return usuario


# ---------------------------
# VALIDAR ROLES
# ---------------------------
def require_role(request: Request, roles_permitidos: list[str]):
    usuario = get_current_user(request)

    if usuario.rol not in roles_permitidos:
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para realizar esta acción"
        )

    return usuario


# ---------------------------
# REQUERIR ROL
# ---------------------------
def _require_role(request: Request, roles_permitidos: list[str]):
    usuario = get_current_user(request)

    if usuario.rol not in roles_permitidos:
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para realizar esta acción"
        )

    return usuario


# ---------------------------
# ROLES ESPECÍFICOS
# ---------------------------
def require_user(request: Request):
    """
    Usuario autenticado (cualquier rol excepto visitante no registrado).
    """
    return _require_role(request, ["visitante", "editor", "administrador"])


def require_editor(request: Request):
    """
    Puede editar contenido. 
    """
    return _require_role(request, ["editor", "administrador"])


def require_admin(request: Request):
    """
    Acceso total.
    """
    return _require_role(request, ["administrador"])