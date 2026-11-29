from collections.abc import Generator
from datetime import UTC, datetime

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.models import (
    Client,
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.repositories import ServiceOrderRepository
from app.schemas import (
    ServiceOrderCreate,
    ServiceOrderUpdate,
)


@pytest.fixture
def session() -> Generator[Session, None, None]:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={
            "check_same_thread": False,
        },
        poolclass=StaticPool,
    )

    Base.metadata.create_all(engine)

    with Session(engine) as database_session:
        yield database_session

    Base.metadata.drop_all(engine)
    engine.dispose()


def create_client(
    session: Session,
    *,
    name: str = "Maria Silva",
    email: str = "maria@example.com",
) -> Client:
    client = Client(
        name=name,
        email=email,
        phone="35999999999",
    )

    session.add(client)
    session.commit()
    session.refresh(client)

    return client


def create_service_order(
    repository: ServiceOrderRepository,
    *,
    client_id: int,
    title: str = "Troca de componente",
    priority: ServiceOrderPriority = (ServiceOrderPriority.MEDIUM),
    status: ServiceOrderStatus = (ServiceOrderStatus.OPEN),
):
    service_order = repository.create(
        ServiceOrderCreate(
            client_id=client_id,
            title=title,
            description=("SubstituiÃ§Ã£o do componente danificado."),
            priority=priority,
        ),
    )

    if status is not ServiceOrderStatus.OPEN:
        service_order.status = status
        repository.save(service_order)

    return service_order


def test_create_and_get_service_order(
    session: Session,
) -> None:
    client = create_client(session)
    repository = ServiceOrderRepository(session)

    created = create_service_order(
        repository,
        client_id=client.id,
    )
    found = repository.get(created.id)

    assert created.id is not None
    assert found is not None
    assert found.client_id == client.id
    assert found.title == "Troca de componente"
    assert found.priority is ServiceOrderPriority.MEDIUM
    assert found.status is ServiceOrderStatus.OPEN


def test_get_missing_service_order(
    session: Session,
) -> None:
    repository = ServiceOrderRepository(session)

    assert repository.get(999) is None


def test_get_all_with_filters(
    session: Session,
) -> None:
    maria = create_client(session)
    joao = create_client(
        session,
        name="Joao Souza",
        email="joao@example.com",
    )
    repository = ServiceOrderRepository(session)

    expected = create_service_order(
        repository,
        client_id=maria.id,
        title="Ordem urgente",
        priority=ServiceOrderPriority.HIGH,
        status=ServiceOrderStatus.IN_PROGRESS,
    )
    create_service_order(
        repository,
        client_id=maria.id,
        title="Ordem comum",
        priority=ServiceOrderPriority.LOW,
    )
    create_service_order(
        repository,
        client_id=joao.id,
        title="Ordem de outro cliente",
        priority=ServiceOrderPriority.HIGH,
        status=ServiceOrderStatus.IN_PROGRESS,
    )

    service_orders = repository.get_all(
        client_id=maria.id,
        status=ServiceOrderStatus.IN_PROGRESS,
        priority=ServiceOrderPriority.HIGH,
    )

    assert service_orders == [expected]


def test_get_all_supports_pagination(
    session: Session,
) -> None:
    client = create_client(session)
    repository = ServiceOrderRepository(session)

    create_service_order(
        repository,
        client_id=client.id,
        title="Primeira ordem",
    )
    second = create_service_order(
        repository,
        client_id=client.id,
        title="Segunda ordem",
    )
    create_service_order(
        repository,
        client_id=client.id,
        title="Terceira ordem",
    )

    service_orders = repository.get_all(
        skip=1,
        limit=1,
    )

    assert service_orders == [second]


def test_update_service_order(
    session: Session,
) -> None:
    client = create_client(session)
    repository = ServiceOrderRepository(session)
    service_order = create_service_order(
        repository,
        client_id=client.id,
    )

    updated = repository.update(
        service_order,
        ServiceOrderUpdate(
            title="Componente substituÃ­do",
            description=("Componente substituÃ­do durante o teste."),
            priority=ServiceOrderPriority.HIGH,
        ),
    )

    assert updated.title == "Componente substituÃ­do"
    assert updated.description == ("Componente substituÃ­do durante o teste.")
    assert updated.priority is ServiceOrderPriority.HIGH


def test_save_service_order_status(
    session: Session,
) -> None:
    client = create_client(session)
    repository = ServiceOrderRepository(session)
    service_order = create_service_order(
        repository,
        client_id=client.id,
    )
    completed_at = datetime.now(UTC)

    service_order.status = ServiceOrderStatus.COMPLETED
    service_order.completed_at = completed_at

    saved = repository.save(service_order)

    assert saved.status is ServiceOrderStatus.COMPLETED
    assert saved.completed_at is not None
    assert saved.completed_at.replace(tzinfo=UTC) == completed_at


def test_delete_service_order(
    session: Session,
) -> None:
    client = create_client(session)
    repository = ServiceOrderRepository(session)
    service_order = create_service_order(
        repository,
        client_id=client.id,
    )
    service_order_id = service_order.id

    repository.delete(service_order)

    assert repository.get(service_order_id) is None
