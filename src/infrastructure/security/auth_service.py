import bcrypt
from datetime import datetime, timedelta
from jose import jwt, JWTError
from src.config.settings import get_settings

settings = get_settings()

class AuthService:

    def __init__(self):
        self.secret_key = settings.jwt_secret_key
        self.algorithm = settings.jwt_algorithm
        self.access_token_expires_minutes = settings.jwt_expire_minutes

    # ------------------------
    # HASH PASSWORD
    # ------------------------
    def hash_password(self, password: str) -> str:
        hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
        return hashed.decode("utf-8")

    # ------------------------
    # VERIFY PASSWORD
    # ------------------------
    def verify_password(self, plain: str, hashed: str) -> bool:
        try:
            return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
        except:
            return False

    # ------------------------
    # CREATE JWT
    # ------------------------
    def create_access_token(self, data: dict, expires_minutes: int = None):
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(
            minutes=expires_minutes or self.access_token_expires_minutes
        )
        to_encode.update({"exp": expire})

        token = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return token

    # ------------------------
    # DECODE JWT
    # ------------------------
    def decode_token(self, token: str):
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except JWTError:
            return None

# Instancia global (sin Depends)
auth_service = AuthService()