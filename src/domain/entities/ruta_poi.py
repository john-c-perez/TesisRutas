from dataclasses import dataclass
from typing import Optional
@dataclass
class RutaPOI:
    poi_id: str # ID del POI (sitio patrimonial)
    order: int  #Posición dentro de la ruta