from app.database.base import Base
from app.models import Client, ServiceOrder


def test_client_model_is_registered() -> None:
    assert Client.__tablename__ == "clients"
    assert Base.metadata.tables["clients"] is Client.__table__


def test_service_order_model_is_registered() -> None:
    assert ServiceOrder.__tablename__ == "service_orders"
    assert Base.metadata.tables["service_orders"] is ServiceOrder.__table__


def test_service_order_references_client() -> None:
    client_id = ServiceOrder.__table__.c.client_id
    foreign_key = next(iter(client_id.foreign_keys))

    assert foreign_key.target_fullname == "clients.id"
