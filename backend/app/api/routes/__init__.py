from app.api.routes.clients import router as clients_router
from app.api.routes.root import router as root_router
from app.api.routes.service_orders import (
    router as service_orders_router,
)

__all__ = [
    "clients_router",
    "root_router",
    "service_orders_router",
]
