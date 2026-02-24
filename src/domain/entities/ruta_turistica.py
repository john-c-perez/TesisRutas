from dataclasses import dataclass, field
from typing import List, Optional
from datetime import datetime
from src.domain.entities.ruta_poi import RutaPOI

@dataclass
class RutaTuristica:
    nombre: str                        # Nombre asignado por el admin
    descripcion: Optional[str]         # Opcional
    categoria: str
    puntos: List[RutaPOI] = field(default_factory=list)   # Los POI ordenados
    creado_en: datetime = field(default_factory=datetime.utcnow)