from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    Client,
    ServiceOrder,
    ServiceOrderStatus,
)
from app.schemas import ClientCreate, ClientUpdate


class ClientRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def create(self, data: ClientCreate) -> Client:
        client = Client(**data.model_dump())

        self.session.add(client)
        self.session.commit()
        self.session.refresh(client)

        return client

    def get(self, client_id: int) -> Client | None:
        return self.session.get(Client, client_id)

    def get_by_email(self, email: str) -> Client | None:
        statement = select(Client).where(Client.email == email)

        return self.session.scalar(statement)

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
    ) -> list[Client]:
        statement = select(Client).order_by(Client.id).offset(skip).limit(limit)

        return list(self.session.scalars(statement))

    def has_active_service_orders(
        self,
        client_id: int,
    ) -> bool:
        active_statuses = [
            ServiceOrderStatus.OPEN,
            ServiceOrderStatus.IN_PROGRESS,
        ]

        statement = (
            select(ServiceOrder.id)
            .where(
                ServiceOrder.client_id == client_id,
                ServiceOrder.status.in_(active_statuses),
            )
            .limit(1)
        )

        return self.session.scalar(statement) is not None

    def update(
        self,
        client: Client,
        data: ClientUpdate,
    ) -> Client:
        changes = data.model_dump(exclude_unset=True)

        for field, value in changes.items():
            setattr(client, field, value)

        self.session.add(client)
        self.session.commit()
        self.session.refresh(client)

        return client

    def delete(self, client: Client) -> None:
        self.session.delete(client)
        self.session.commit()
