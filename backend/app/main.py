from fastapi import FastAPI

from app.api.routes import (
    clients_router,
    root_router,
    service_orders_router,
)

app = FastAPI(
    title="Sistema de Gestao de Ordens de Servico",
    version="0.1.0",
)

app.include_router(root_router)
app.include_router(clients_router)
app.include_router(service_orders_router)
