from app.api.routes.clients import router as clients_router
from app.api.routes.root import router as root_router

__all__ = [
    "clients_router",
    "root_router",
]
