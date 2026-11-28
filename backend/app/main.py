from fastapi import FastAPI

from app.api.routes.root import router as root_router

app = FastAPI(
    title="Sistema de Gestao de Ordens de Servico",
    version="0.1.0",
)

app.include_router(root_router)
