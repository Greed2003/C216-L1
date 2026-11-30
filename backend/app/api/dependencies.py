from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.repositories import (
    ClientRepository,
    ServiceOrderRepository,
)
from app.services import (
    ClientService,
    ServiceOrderService,
)

DatabaseSession = Annotated[
    Session,
    Depends(get_session),
]


def get_client_service(
    session: DatabaseSession,
) -> ClientService:
    repository = ClientRepository(session)

    return ClientService(repository)


def get_service_order_service(
    session: DatabaseSession,
) -> ServiceOrderService:
    repository = ServiceOrderRepository(session)
    client_repository = ClientRepository(session)

    return ServiceOrderService(
        repository,
        client_repository,
    )


ClientServiceDependency = Annotated[
    ClientService,
    Depends(get_client_service),
]

ServiceOrderServiceDependency = Annotated[
    ServiceOrderService,
    Depends(get_service_order_service),
]
