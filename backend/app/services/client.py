from app.models import Client
from app.repositories import ClientRepository
from app.schemas import ClientCreate, ClientUpdate


class ClientNotFoundError(Exception):
    def __init__(self, client_id: int) -> None:
        self.client_id = client_id

        super().__init__(
            f"Cliente {client_id} não encontrado.",
        )


class ClientEmailAlreadyExistsError(Exception):
    def __init__(self, email: str) -> None:
        self.email = email

        super().__init__(
            "Já existe um cliente cadastrado com este email.",
        )


class ClientHasActiveOrdersError(Exception):
    def __init__(self, client_id: int) -> None:
        self.client_id = client_id

        super().__init__(
            "O cliente possui ordens de serviço ativas.",
        )


class ClientService:
    def __init__(
        self,
        repository: ClientRepository,
    ) -> None:
        self.repository = repository

    def create(self, data: ClientCreate) -> Client:
        existing_client = self.repository.get_by_email(
            str(data.email),
        )

        if existing_client is not None:
            raise ClientEmailAlreadyExistsError(
                str(data.email),
            )

        return self.repository.create(data)

    def get(self, client_id: int) -> Client:
        client = self.repository.get(client_id)

        if client is None:
            raise ClientNotFoundError(client_id)

        return client

    def list_clients(
        self,
        skip: int = 0,
        limit: int = 100,
    ) -> list[Client]:
        return self.repository.get_all(
            skip=skip,
            limit=limit,
        )

    def update(
        self,
        client_id: int,
        data: ClientUpdate,
    ) -> Client:
        client = self.get(client_id)

        if data.email is not None:
            existing_client = self.repository.get_by_email(
                str(data.email),
            )

            if existing_client is not None and existing_client.id != client.id:
                raise ClientEmailAlreadyExistsError(
                    str(data.email),
                )

        return self.repository.update(
            client,
            data,
        )

    def delete(self, client_id: int) -> None:
        client = self.get(client_id)

        if self.repository.has_active_service_orders(
            client.id,
        ):
            raise ClientHasActiveOrdersError(client.id)

        self.repository.delete(client)
