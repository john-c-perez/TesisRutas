from src.infrastructure.database.mongo_config import MongoDBConnection

db = MongoDBConnection.get_db()

if db is not None:
    print("Base de datos disponible:", db.name)
else:
    print("No se pudo establecer conexión.")