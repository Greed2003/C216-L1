from fastapi import APIRouter

router = APIRouter()


@router.get("/", tags=["root"])
def root() -> dict[str, str]:
    return {
        "message": "API do Sistema de Gestao de Ordens de Servico",
    }


@router.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
