from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.infrastructure.api.routers import destinos_router
from src.infrastructure.api.routers import rutas_router
from src.infrastructure.api.routers import auth_router
from src.infrastructure.api.routers import usuario_router

app = FastAPI(title="Turismo Digital UCE API")

# =========================
# CORS CONFIGURATION
# =========================
origins = [
    "http://localhost:5173",  # Vite (frontend)
    "http://127.0.0.1:5173",
    "https://tesis-rutas.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#Rutas
app.include_router(destinos_router.router)
app.include_router(rutas_router.router)
app.include_router(auth_router.router)
app.include_router(usuario_router.router)

@app.get("/")
def root():
    return {"message": "API de Turismo Digital UCE funcionando correctamente 🚀"}