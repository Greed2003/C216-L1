from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.session import get_session
from app.main import app
from app.models import (
    ServiceOrder,
    ServiceOrderPriority,
    ServiceOrderStatus,
)


@pytest.fixture
def engine() -> Generator[Engine, None, None]:
    database_engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={
            "check_same_thread": False,
        },
        poolclass=StaticPool,
    )

    Base.metadata.create_all(database_engine)

    yield database_engine

    Base.metadata.drop_all(database_engine)
    database_engine.dispose()


@pytest.fixture
def database_session(
    engine: Engine,
) -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session


@pytest.fixture
def api_client(
    engine: Engine,
) -> Generator[TestClient, None, None]:
    def override_get_session() -> Generator[
        Session,
        None,
        None,
    ]:
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = override_get_session

    with TestClient(app) as client:
        yield client

    app.dependency_overrides.clear()


def client_payload(
    email: str = "maria@example.com",
) -> dict[str, str]:
    return {
        "name": "Maria Silva",
        "email": email,
        "phone": "35999999999",
    }


def create_client(
    api_client: TestClient,
) -> dict:
    response = api_client.post(
        "/clients/",
        json=client_payload(),
    )

    assert response.status_code == 201

    return response.json()


def test_create_and_list_clients(
    api_client: TestClient,
) -> None:
    created = create_client(api_client)

    response = api_client.get("/clients/")

    assert response.status_code == 200
    assert response.json() == [created]


def test_get_client(
    api_client: TestClient,
) -> None:
    created = create_client(api_client)

    response = api_client.get(
        f"/clients/{created['id']}",
    )

    assert response.status_code == 200
    assert response.json() == created


def test_get_missing_client(
    api_client: TestClient,
) -> None:
    response = api_client.get("/clients/999")

    assert response.status_code == 404
    assert response.json() == {
        "detail": "Cliente 999 não encontrado.",
    }


def test_create_rejects_duplicated_email(
    api_client: TestClient,
) -> None:
    create_client(api_client)

    response = api_client.post(
        "/clients/",
        json=client_payload(),
    )

    assert response.status_code == 409
    assert response.json() == {
        "detail": ("Já existe um cliente cadastrado com este email."),
    }


def test_update_client(
    api_client: TestClient,
) -> None:
    created = create_client(api_client)

    response = api_client.patch(
        f"/clients/{created['id']}",
        json={
            "name": "Maria Souza",
            "phone": "35988888888",
        },
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Maria Souza"
    assert response.json()["phone"] == "35988888888"
    assert response.json()["email"] == "maria@example.com"


def test_delete_client(
    api_client: TestClient,
) -> None:
    created = create_client(api_client)

    response = api_client.delete(
        f"/clients/{created['id']}",
    )

    assert response.status_code == 204

    get_response = api_client.get(
        f"/clients/{created['id']}",
    )

    assert get_response.status_code == 404


def test_delete_rejects_active_orders(
    api_client: TestClient,
    database_session: Session,
) -> None:
    created = create_client(api_client)

    service_order = ServiceOrder(
        client_id=created["id"],
        title="Troca de componente",
        description="Componente danificado.",
        priority=ServiceOrderPriority.HIGH,
        status=ServiceOrderStatus.OPEN,
    )

    database_session.add(service_order)
    database_session.commit()

    response = api_client.delete(
        f"/clients/{created['id']}",
    )

    assert response.status_code == 409
    assert response.json() == {
        "detail": ("O cliente possui ordens de serviço ativas."),
    }
