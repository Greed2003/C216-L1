from typing import Annotated

from fastapi import (
    APIRouter,
    HTTPException,
    Query,
    Response,
    status,
)

from app.api.dependencies import ClientServiceDependency
from app.models import Client
from app.schemas import (
    ClientCreate,
    ClientRead,
    ClientUpdate,
)
from app.services import (
    ClientEmailAlreadyExistsError,
    ClientHasActiveOrdersError,
    ClientNotFoundError,
)

router = APIRouter(
    prefix="/clients",
    tags=["clients"],
)


@router.post(
    "/",
    response_model=ClientRead,
    status_code=status.HTTP_201_CREATED,
)
def create_client(
    data: ClientCreate,
    service: ClientServiceDependency,
) -> Client:
    try:
        return service.create(data)
    except ClientEmailAlreadyExistsError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.get(
    "/",
    response_model=list[ClientRead],
)
def list_clients(
    service: ClientServiceDependency,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
) -> list[Client]:
    return service.list_clients(
        skip=skip,
        limit=limit,
    )


@router.get(
    "/{client_id}",
    response_model=ClientRead,
)
def get_client(
    client_id: int,
    service: ClientServiceDependency,
) -> Client:
    try:
        return service.get(client_id)
    except ClientNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.patch(
    "/{client_id}",
    response_model=ClientRead,
)
def update_client(
    client_id: int,
    data: ClientUpdate,
    service: ClientServiceDependency,
) -> Client:
    try:
        return service.update(
            client_id,
            data,
        )
    except ClientNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
    except ClientEmailAlreadyExistsError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.delete(
    "/{client_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_client(
    client_id: int,
    service: ClientServiceDependency,
) -> Response:
    try:
        service.delete(client_id)
    except ClientNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
    except ClientHasActiveOrdersError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error

    return Response(
        status_code=status.HTTP_204_NO_CONTENT,
    )
