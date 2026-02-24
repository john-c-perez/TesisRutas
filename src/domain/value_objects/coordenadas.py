from dataclasses import dataclass

@dataclass(frozen=True)
class Coordenadas:
    """
    Value Object que representa una ubicación geográfica mediante latitud y longitud.
    Inmutable y validado según los rangos estándar de coordenadas GPS.
    """

    latitud: float
    longitud: float

    def __post_init__(self):
        # Validamos que los valores sean numéricos
        if not isinstance(self.latitud, (float, int)) or not isinstance(self.longitud, (float, int)):
            raise TypeError("La latitud y la longitud deben ser valores numéricos (float o int).")

        # Validamos los rangos válidos para coordenadas geográficas
        if not -90 <= self.latitud <= 90:
            raise ValueError("La latitud debe estar entre -90 y 90 grados.")
        if not -180 <= self.longitud <= 180:
            raise ValueError("La longitud debe estar entre -180 y 180 grados.")

    def to_dict(self) -> dict:
        """Convierte el objeto Coordenadas a un diccionario (para almacenarlo en MongoDB, por ejemplo)."""
        return {
            "latitud": self.latitud,
            "longitud": self.longitud
        }

    def __str__(self) -> str:
        """Representación legible del objeto, útil para logs o debugging."""
        return f"({self.latitud}, {self.longitud})"

    def __eq__(self, other) -> bool:
        """Compara si dos coordenadas son iguales por valor."""
        if not isinstance(other, Coordenadas):
            return False
        return self.latitud == other.latitud and self.longitud == other.longitud