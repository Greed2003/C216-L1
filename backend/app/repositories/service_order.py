from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    ServiceOrder,
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.schemas import (
    ServiceOrderCreate,
    ServiceOrderUpdate,
)


class ServiceOrderRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(
        self,
        data: ServiceOrderCreate,
    ) -> ServiceOrder:
        service_order = ServiceOrder(
            **data.model_dump(),
        )

        self.session.add(service_order)
        self.session.commit()
        self.session.refresh(service_order)

        return service_order

    def get(
        self,
        service_order_id: int,
    ) -> ServiceOrder | None:
        return self.session.get(
            ServiceOrder,
            service_order_id,
        )

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        client_id: int | None = None,
        status: ServiceOrderStatus | None = None,
        priority: ServiceOrderPriority | None = None,
    ) -> list[ServiceOrder]:
        statement = select(ServiceOrder)

        if client_id is not None:
            statement = statement.where(
                ServiceOrder.client_id == client_id,
            )

        if status is not None:
            statement = statement.where(
                ServiceOrder.status == status,
            )

        if priority is not None:
            statement = statement.where(
                ServiceOrder.priority == priority,
            )

        statement = statement.order_by(ServiceOrder.id).offset(skip).limit(limit)

        return list(self.session.scalars(statement))

    def update(
        self,
        service_order: ServiceOrder,
        data: ServiceOrderUpdate,
    ) -> ServiceOrder:
        changes = data.model_dump(
            exclude_unset=True,
        )

        for field, value in changes.items():
            setattr(
                service_order,
                field,
                value,
            )

        return self.save(service_order)

    def save(
        self,
        service_order: ServiceOrder,
    ) -> ServiceOrder:
        self.session.add(service_order)
        self.session.commit()
        self.session.refresh(service_order)

        return service_order

    def delete(
        self,
        service_order: ServiceOrder,
    ) -> None:
        self.session.delete(service_order)
        self.session.commit()
