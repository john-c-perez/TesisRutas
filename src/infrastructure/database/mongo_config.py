from pymongo import MongoClient, errors
from src.config.settings import get_settings

# Cargamos la configuración global
settings = get_settings()

class MongoDBConnection:
    """
    Clase que administra la conexión a MongoDB Atlas.
    Usa el patrón Singleton para mantener una única conexión activa
    durante el ciclo de vida de la aplicación.
    """
    _client = None  # Cliente MongoDB (compartido)
    _db = None      # Referencia a la base de datos

    @classmethod
    def connect(cls):
        """
        Establece la conexión con MongoDB si no existe una activa.
        """
        if cls._client is None:
            try:
                print("🔗 Conectando a MongoDB Atlas...")
                cls._client = MongoClient(settings.mongo_uri, serverSelectionTimeoutMS=5000)
                cls._db = cls._client[settings.mongo_db]
                # Validamos la conexión (llamando al servidor)
                cls._client.admin.command('ping')
                print(f"✅ Conectado a MongoDB ({settings.mongo_db}) correctamente.")
            except errors.ServerSelectionTimeoutError:
                print("❌ Error: No se pudo conectar a MongoDB (timeout). Verifica el URI o la red.")
            except Exception as e:
                print(f"⚠️ Error inesperado al conectar con MongoDB: {e}")

        return cls._db

    @classmethod
    def get_db(cls):
        """
        Devuelve la instancia actual de la base de datos.
        Si no existe, intenta reconectarse automáticamente.
        """
        if cls._db is None:
            cls.connect()
        return cls._db
    
def get_database():
    """
    Devuelve una instancia de la base de datos MongoDB activa.
    Esta función sirve como wrapper para usar fácilmente desde otros módulos.
    """
    return MongoDBConnection.get_db()