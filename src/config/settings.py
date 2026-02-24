import json
import os
from pathlib import Path
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    """
    Clase principal de configuración.
    Primero intenta leer variables desde el entorno (.env o variables del sistema),
    y si no existen, carga desde un archivo local JSON (solo en entorno de desarrollo).
    """
    app_name: str = "FARM Turismo API"
    debug: bool = True
    #MongoDB
    mongo_uri: str = None
    mongo_db: str = "turismo_digital_uce"

    #Cloudinary
    cloudinary_cloud_name: str | None = None
    cloudinary_api_key: str | None = None
    cloudinary_api_secret: str | None = None

    # JWT
    jwt_secret_key: str | None = None
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60

    class Config:
        # Archivo .env opcional (por ejemplo en servidores o Docker)
        env_file = ".env"
        env_file_encoding = "utf-8"

# Función que intenta cargar las variables desde el archivo local si existe
def load_local_config():
    config_path = Path(__file__).resolve().parent / "local_config.json"
    if config_path.exists():
        try:
            with open(config_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                # Carga las claves al entorno temporalmente
                os.environ.setdefault("MONGO_URI", data.get("MONGO_URI", ""))
                os.environ.setdefault("MONGO_DB", data.get("MONGO_DB", "turismo_digital_uce"))

                #Carga las claves al entorno de cloudinary
                os.environ.setdefault("CLOUDINARY_CLOUD_NAME", data.get("CLOUDINARY_CLOUD_NAME", ""))
                os.environ.setdefault("CLOUDINARY_API_KEY", data.get("CLOUDINARY_API_KEY", ""))
                os.environ.setdefault("CLOUDINARY_API_SECRET", data.get("CLOUDINARY_API_SECRET", ""))

                # JWT
                os.environ.setdefault("JWT_SECRET_KEY", data.get("JWT_SECRET_KEY", ""))
                os.environ.setdefault("JWT_ALGORITHM", data.get("JWT_ALGORITHM", "HS256"))
                os.environ.setdefault("JWT_EXPIRE_MINUTES", str(data.get("JWT_EXPIRE_MINUTES", 60)))
        except Exception as e:
            print(f"⚠️ Error al leer local_config.json: {e}")

# Esta función cachea la configuración (patrón Singleton)
@lru_cache()
def get_settings() -> Settings:
    load_local_config()  # Intenta cargar desde local_config.json
    return Settings()