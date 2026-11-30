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


def create_client(
    api_client: TestClient,
    *,
    name: str = "Maria Silva",
    email: str = "maria@example.com",
) -> dict:
    response = api_client.post(
        "/clients/",
        json={
            "name": name,
            "email": email,
            "phone": "35999999999",
        },
    )

    assert response.status_code == 201

    return response.json()


def create_service_order(
    api_client: TestClient,
    *,
    client_id: int,
    title: str = "Troca de componente",
    priority: str = "media",
) -> dict:
    response = api_client.post(
        "/service-orders/",
        json={
            "client_id": client_id,
            "title": title,
            "description": ("Substituição do componente danificado."),
            "priority": priority,
        },
    )

    assert response.status_code == 201

    return response.json()


def test_create_and_list_service_orders(
    api_client: TestClient,
) -> None:
    client = create_client(api_client)

    created = create_service_order(
        api_client,
        client_id=client["id"],
    )

    assert created["client_id"] == client["id"]
    assert created["status"] == "aberta"
    assert created["priority"] == "media"
    assert created["completed_at"] is None

    response = api_client.get(
        "/service-orders/",
    )

    assert response.status_code == 200
    assert response.json() == [created]


def test_create_rejects_missing_client(
    api_client: TestClient,
) -> None:
    response = api_client.post(
        "/service-orders/",
        json={
            "client_id": 999,
            "title": "Troca de componente",
            "description": "Componente danificado.",
            "priority": "alta",
        },
    )

    assert response.status_code == 404
    assert response.json() == {
        "detail": "Cliente 999 não encontrado.",
    }


def test_get_service_order(
    api_client: TestClient,
) -> None:
    client = create_client(api_client)

    created = create_service_order(
        api_client,
        client_id=client["id"],
    )

    response = api_client.get(
        f"/service-orders/{created['id']}",
    )

    assert response.status_code == 200
    assert response.json() == created


def test_get_missing_service_order(
    api_client: TestClient,
) -> None:
    response = api_client.get(
        "/service-orders/999",
    )

    assert response.status_code == 404
    assert response.json() == {
        "detail": ("Ordem de serviço 999 não encontrada."),
    }


def test_filter_service_orders(
    api_client: TestClient,
) -> None:
    maria = create_client(api_client)

    joao = create_client(
        api_client,
        name="Joao Souza",
        email="joao@example.com",
    )

    expected = create_service_order(
        api_client,
        client_id=maria["id"],
        title="Ordem urgente",
        priority="alta",
    )

    api_client.patch(
        f"/service-orders/{expected['id']}/status",
        json={"status": "em_andamento"},
    )

    create_service_order(
        api_client,
        client_id=maria["id"],
        title="Ordem comum",
        priority="baixa",
    )

    other_order = create_service_order(
        api_client,
        client_id=joao["id"],
        title="Ordem de outro cliente",
        priority="alta",
    )

    api_client.patch(
        f"/service-orders/{other_order['id']}/status",
        json={"status": "em_andamento"},
    )

    response = api_client.get(
        "/service-orders/",
        params={
            "client_id": maria["id"],
            "status": "em_andamento",
            "priority": "alta",
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == expected["id"]


def test_update_service_order(
    api_client: TestClient,
) -> None:
    client = create_client(api_client)

    created = create_service_order(
        api_client,
        client_id=client["id"],
    )

    response = api_client.patch(
        f"/service-orders/{created['id']}",
        json={
            "title": "Componente substituído",
            "description": ("Componente substituído durante o teste."),
            "priority": "alta",
        },
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Componente substituído"
    assert response.json()["priority"] == "alta"
    assert response.json()["status"] == "aberta"


def test_change_service_order_status(
    api_client: TestClient,
) -> None:
    client = create_client(api_client)

    created = create_service_order(
        api_client,
        client_id=client["id"],
    )

    started_response = api_client.patch(
        f"/service-orders/{created['id']}/status",
        json={"status": "em_andamento"},
    )

    assert started_response.status_code == 200
    assert started_response.json()["status"] == "em_andamento"
    assert started_response.json()["completed_at"] is None

    completed_response = api_client.patch(
        f"/service-orders/{created['id']}/status",
        json={"status": "concluida"},
    )

    assert completed_response.status_code == 200
    assert completed_response.json()["status"] == "concluida"
    assert completed_response.json()["completed_at"] is not None


def test_rejects_invalid_status_transition(
    api_client: TestClient,
) -> None:
    client = create_client(api_client)

    created = create_service_order(
        api_client,
        client_id=client["id"],
    )

    response = api_client.patch(
        f"/service-orders/{created['id']}/status",
        json={"status": "concluida"},
    )

    assert response.status_code == 409
    assert response.json() == {
        "detail": ("Transição de status de 'aberta' para 'concluida' não permitida."),
    }


def test_delete_service_order(
    api_client: TestClient,
) -> None:
    client = create_client(api_client)

    created = create_service_order(
        api_client,
        client_id=client["id"],
    )

    response = api_client.delete(
        f"/service-orders/{created['id']}",
    )

    assert response.status_code == 204

    get_response = api_client.get(
        f"/service-orders/{created['id']}",
    )

    assert get_response.status_code == 404
