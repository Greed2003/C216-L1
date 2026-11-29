from collections.abc import Callable
from datetime import UTC, datetime

from app.models import (
    ServiceOrder,
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.repositories import (
    ClientRepository,
    ServiceOrderRepository,
)
from app.schemas import (
    ServiceOrderCreate,
    ServiceOrderStatusUpdate,
    ServiceOrderUpdate,
)
from app.services.client import ClientNotFoundError


def utc_now() -> datetime:
    return datetime.now(UTC)


class ServiceOrderNotFoundError(Exception):
    def __init__(self, service_order_id: int) -> None:
        self.service_order_id = service_order_id

        super().__init__(
            f"Ordem de serviço {service_order_id} não encontrada.",
        )


class InvalidServiceOrderStatusTransitionError(Exception):
    def __init__(
        self,
        current_status: ServiceOrderStatus,
        target_status: ServiceOrderStatus,
    ) -> None:
        self.current_status = current_status
        self.target_status = target_status

        super().__init__(
            "Transição de status de "
            f"'{current_status.value}' para "
            f"'{target_status.value}' não permitida.",
        )


ALLOWED_STATUS_TRANSITIONS: dict[
    ServiceOrderStatus,
    set[ServiceOrderStatus],
] = {
    ServiceOrderStatus.OPEN: {
        ServiceOrderStatus.IN_PROGRESS,
        ServiceOrderStatus.CANCELED,
    },
    ServiceOrderStatus.IN_PROGRESS: {
        ServiceOrderStatus.COMPLETED,
        ServiceOrderStatus.CANCELED,
    },
    ServiceOrderStatus.COMPLETED: set(),
    ServiceOrderStatus.CANCELED: set(),
}


class ServiceOrderService:
    def __init__(
        self,
        repository: ServiceOrderRepository,
        client_repository: ClientRepository,
        now_provider: Callable[[], datetime] = utc_now,
    ) -> None:
        self.repository = repository
        self.client_repository = client_repository
        self.now_provider = now_provider

    def create(
        self,
        data: ServiceOrderCreate,
    ) -> ServiceOrder:
        client = self.client_repository.get(
            data.client_id,
        )

        if client is None:
            raise ClientNotFoundError(data.client_id)

        return self.repository.create(data)

    def get(
        self,
        service_order_id: int,
    ) -> ServiceOrder:
        service_order = self.repository.get(
            service_order_id,
        )

        if service_order is None:
            raise ServiceOrderNotFoundError(
                service_order_id,
            )

        return service_order

    def list_service_orders(
        self,
        skip: int = 0,
        limit: int = 100,
        client_id: int | None = None,
        status: ServiceOrderStatus | None = None,
        priority: ServiceOrderPriority | None = None,
    ) -> list[ServiceOrder]:
        return self.repository.get_all(
            skip=skip,
            limit=limit,
            client_id=client_id,
            status=status,
            priority=priority,
        )

    def update(
        self,
        service_order_id: int,
        data: ServiceOrderUpdate,
    ) -> ServiceOrder:
        service_order = self.get(service_order_id)

        return self.repository.update(
            service_order,
            data,
        )

    def change_status(
        self,
        service_order_id: int,
        data: ServiceOrderStatusUpdate,
    ) -> ServiceOrder:
        service_order = self.get(service_order_id)
        current_status = service_order.status
        target_status = data.status

        allowed_statuses = ALLOWED_STATUS_TRANSITIONS[current_status]

        if target_status not in allowed_statuses:
            raise InvalidServiceOrderStatusTransitionError(
                current_status,
                target_status,
            )

        service_order.status = target_status

        if target_status is ServiceOrderStatus.COMPLETED:
            service_order.completed_at = self.now_provider()
        else:
            service_order.completed_at = None

        return self.repository.save(service_order)

    def delete(
        self,
        service_order_id: int,
    ) -> None:
        service_order = self.get(service_order_id)

        self.repository.delete(service_order)
