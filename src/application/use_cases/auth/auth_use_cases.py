from src.application.use_cases.users.Login_usuario import LoginUsuarioUseCase
from src.infrastructure.security.auth_service import AuthService


class AuthUseCases:

    def __init__(self, login_use_case: LoginUsuarioUseCase, auth_service: AuthService):
        self.login_use_case = login_use_case
        self.auth_service = auth_service

    def login(self, email: str, password: str):
        """
        Valida credenciales, genera JWT y devuelve información del usuario.
        """
        usuario = self.login_use_case.execute(email, password)

        # Payload del JWT
        payload = {
            "id": usuario.id,
            "email": usuario.email,
            "rol": usuario.rol,
        }

        token = self.auth_service.create_access_token(payload)

        return {
            "access_token": token,
            "token_type": "bearer",
            "usuario": {
                "id": usuario.id,
                "nombre": usuario.nombre,
                "email": usuario.email,
                "rol": usuario.rol,
            }
        }