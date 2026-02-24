from typing import List, Optional
from datetime import datetime

class Usuario:
    def __init__(
        self,
        id: str,
        nombre: str,
        email: str,
        password_hash: str,
        rol: str = "visitante",
        favoritos: Optional[List] = None,
        rutas_recorridas: Optional[List] = None,
        pois_visitados: Optional[List] = None,
        fecha_creacion: Optional[datetime] = None,
    ):
        self.id = id
        self.nombre = nombre
        self.email = email
        self.password_hash = password_hash
        self.rol = rol  # "admin", "editor", "visitante"
        self.favoritos = favoritos or []
        self.rutas_recorridas = rutas_recorridas or []
        self.pois_visitados = pois_visitados or []
        self.fecha_creacion = fecha_creacion or datetime.utcnow()

    