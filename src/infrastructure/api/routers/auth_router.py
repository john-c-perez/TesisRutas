from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr

from src.config.settings import get_settings
from src.infrastructure.database.mongo_config import get_database

# Repositorios
from src.infrastructure.database.usuario_repository_impl import UsuarioRepositoryImpl

# Use Cases
from src.application.use_cases.users.Registrar_usuario import RegisterUsuarioUseCase
from src.application.use_cases.users.Login_usuario import LoginUsuarioUseCase
from src.application.use_cases.auth.auth_use_cases import AuthUseCases

# Auth service
from src.infrastructure.security.auth_service import AuthService


router = APIRouter(prefix="/auth", tags=["Autenticación"])

settings = get_settings()
db = get_database()

usuario_repo = UsuarioRepositoryImpl(db)
register_uc = RegisterUsuarioUseCase(usuario_repo)
login_uc = LoginUsuarioUseCase(usuario_repo)
auth_service = AuthService()
auth_uc = AuthUseCases(login_uc, auth_service)


# -------------------------------------------------------------
# Request models
# -------------------------------------------------------------

class RegisterRequest(BaseModel):
    nombre: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# -------------------------------------------------------------
# Endpoints
# -------------------------------------------------------------

@router.post("/register")
def register_user(data: RegisterRequest):
    """
    Registrar un nuevo usuario.
    """
    try:
        usuario = register_uc.execute(
            nombre=data.nombre,
            email=data.email,
            password=data.password,
        )

        return {
            "message": "Usuario registrado correctamente.",
            "usuario": {
                "id": usuario.id,
                "nombre": usuario.nombre,
                "email": usuario.email,
                "rol": usuario.rol,
            }
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
def login_user(data: LoginRequest):
    """
    Login con email y password → devuelve JWT.
    """
    try:
        respuesta = auth_uc.login(data.email, data.password)
        return respuesta

    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))