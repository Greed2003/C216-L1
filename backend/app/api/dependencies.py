from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.database.session import get_session
from app.repositories import ClientRepository
from app.services import ClientService

DatabaseSession = Annotated[
    Session,
    Depends(get_session),
]


def get_client_service(
    session: DatabaseSession,
) -> ClientService:
    repository = ClientRepository(session)

    return ClientService(repository)


ClientServiceDependency = Annotated[
    ClientService,
    Depends(get_client_service),
]
