from typing import Annotated

from fastapi import (
    APIRouter,
    HTTPException,
    Query,
    Response,
    status,
)

from app.api.dependencies import (
    ServiceOrderServiceDependency,
)
from app.models import (
    ServiceOrder,
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.schemas import (
    ServiceOrderCreate,
    ServiceOrderRead,
    ServiceOrderStatusUpdate,
    ServiceOrderUpdate,
)
from app.services import (
    ClientNotFoundError,
    InvalidServiceOrderStatusTransitionError,
    ServiceOrderNotFoundError,
)

router = APIRouter(
    prefix="/service-orders",
    tags=["service-orders"],
)


@router.post(
    "/",
    response_model=ServiceOrderRead,
    status_code=status.HTTP_201_CREATED,
)
def create_service_order(
    data: ServiceOrderCreate,
    service: ServiceOrderServiceDependency,
) -> ServiceOrder:
    try:
        return service.create(data)
    except ClientNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.get(
    "/",
    response_model=list[ServiceOrderRead],
)
def list_service_orders(
    service: ServiceOrderServiceDependency,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
    client_id: Annotated[
        int | None,
        Query(gt=0),
    ] = None,
    order_status: Annotated[
        ServiceOrderStatus | None,
        Query(alias="status"),
    ] = None,
    priority: ServiceOrderPriority | None = None,
) -> list[ServiceOrder]:
    return service.list_service_orders(
        skip=skip,
        limit=limit,
        client_id=client_id,
        status=order_status,
        priority=priority,
    )


@router.get(
    "/{service_order_id}",
    response_model=ServiceOrderRead,
)
def get_service_order(
    service_order_id: int,
    service: ServiceOrderServiceDependency,
) -> ServiceOrder:
    try:
        return service.get(service_order_id)
    except ServiceOrderNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.patch(
    "/{service_order_id}",
    response_model=ServiceOrderRead,
)
def update_service_order(
    service_order_id: int,
    data: ServiceOrderUpdate,
    service: ServiceOrderServiceDependency,
) -> ServiceOrder:
    try:
        return service.update(
            service_order_id,
            data,
        )
    except ServiceOrderNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.patch(
    "/{service_order_id}/status",
    response_model=ServiceOrderRead,
)
def change_service_order_status(
    service_order_id: int,
    data: ServiceOrderStatusUpdate,
    service: ServiceOrderServiceDependency,
) -> ServiceOrder:
    try:
        return service.change_status(
            service_order_id,
            data,
        )
    except ServiceOrderNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
    except InvalidServiceOrderStatusTransitionError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error


@router.delete(
    "/{service_order_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_service_order(
    service_order_id: int,
    service: ServiceOrderServiceDependency,
) -> Response:
    try:
        service.delete(service_order_id)
    except ServiceOrderNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    return Response(
        status_code=status.HTTP_204_NO_CONTENT,
    )
