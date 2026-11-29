from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    clients_router,
    root_router,
    service_orders_router,
)
from app.core.config import CORS_ORIGINS

app = FastAPI(
    title="Sistema de Gestao de Ordens de Servico",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=[
        "GET",
        "POST",
        "PATCH",
        "DELETE",
    ],
    allow_headers=[
        "Content-Type",
    ],
)

app.include_router(root_router)
app.include_router(clients_router)
app.include_router(service_orders_router)
