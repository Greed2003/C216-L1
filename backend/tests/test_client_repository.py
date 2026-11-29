from collections.abc import Generator

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.models import (
    ServiceOrder,
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.repositories import ClientRepository
from app.schemas import ClientCreate, ClientUpdate


@pytest.fixture
def session() -> Generator[Session, None, None]:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    Base.metadata.create_all(engine)

    with Session(engine) as database_session:
        yield database_session

    Base.metadata.drop_all(engine)


def create_client(
    repository: ClientRepository,
    *,
    name: str = "Maria Silva",
    email: str = "maria@example.com",
    phone: str = "35999999999",
):
    return repository.create(
        ClientCreate(
            name=name,
            email=email,
            phone=phone,
        ),
    )


def create_service_order(
    session: Session,
    *,
    client_id: int,
    status: ServiceOrderStatus,
) -> ServiceOrder:
    service_order = ServiceOrder(
        client_id=client_id,
        title="Troca de componente",
        description="Substituição do componente danificado.",
        priority=ServiceOrderPriority.MEDIUM,
        status=status,
    )

    session.add(service_order)
    session.commit()
    session.refresh(service_order)

    return service_order


def test_create_and_get_client(session: Session) -> None:
    repository = ClientRepository(session)

    created = create_client(repository)
    found = repository.get(created.id)

    assert created.id is not None
    assert found is not None
    assert found.name == "Maria Silva"
    assert found.email == "maria@example.com"


def test_get_client_by_email(session: Session) -> None:
    repository = ClientRepository(session)

    create_client(repository)

    found = repository.get_by_email("maria@example.com")

    assert found is not None
    assert found.name == "Maria Silva"


def test_get_all_clients(session: Session) -> None:
    repository = ClientRepository(session)

    create_client(repository)
    create_client(
        repository,
        name="Joao Souza",
        email="joao@example.com",
        phone="35988888888",
    )

    clients = repository.get_all()

    assert len(clients) == 2
    assert [client.name for client in clients] == [
        "Maria Silva",
        "Joao Souza",
    ]


def test_has_active_service_orders(session: Session) -> None:
    repository = ClientRepository(session)
    client = create_client(repository)

    create_service_order(
        session,
        client_id=client.id,
        status=ServiceOrderStatus.OPEN,
    )

    assert repository.has_active_service_orders(
        client.id,
    )


def test_completed_order_is_not_active(session: Session) -> None:
    repository = ClientRepository(session)
    client = create_client(repository)

    create_service_order(
        session,
        client_id=client.id,
        status=ServiceOrderStatus.COMPLETED,
    )

    assert not repository.has_active_service_orders(
        client.id,
    )


def test_update_client(session: Session) -> None:
    repository = ClientRepository(session)
    client = create_client(repository)

    updated = repository.update(
        client,
        ClientUpdate(
            name="Maria Souza",
            phone="35977777777",
        ),
    )

    assert updated.name == "Maria Souza"
    assert updated.phone == "35977777777"
    assert updated.email == "maria@example.com"


def test_delete_client(session: Session) -> None:
    repository = ClientRepository(session)
    client = create_client(repository)
    client_id = client.id

    repository.delete(client)

    assert repository.get(client_id) is None
