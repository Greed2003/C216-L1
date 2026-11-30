# Sistema de Gestão de Ordens de Serviço

Projeto Final da disciplina C216 — Sistemas Distribuídos.

## Objetivo

Desenvolver uma aplicação web full-stack para cadastrar clientes e controlar ordens de serviço durante todo o atendimento.

O sistema centraliza os dados dos clientes, permite acompanhar cada ordem, definir prioridade, alterar o status e consultar os atendimentos por filtros.

## Problema

O acompanhamento de ordens de serviço por anotações ou planilhas pode dificultar a consulta dos atendimentos, a identificação de serviços pendentes e o acompanhamento do histórico.

A aplicação reúne essas informações em um único sistema com persistência em PostgreSQL.

## Funcionalidades

### Clientes

- Cadastro de clientes.
- Consulta de clientes.
- Edição de nome, e-mail e telefone.
- Exclusão de clientes.
- Validação de e-mail.
- Bloqueio de e-mail duplicado.
- Bloqueio da exclusão quando o cliente possui ordens ativas.

### Ordens de serviço

- Cadastro de ordens relacionadas a um cliente.
- Consulta e listagem.
- Edição de título, descrição e prioridade.
- Exclusão.
- Prioridades baixa, média e alta.
- Filtros por cliente, status e prioridade.
- Data de abertura.
- Data automática de conclusão.
- Resumo das ordens no painel principal.

### Fluxo de status

Toda ordem nova começa como `aberta`.

Transições permitidas:

- `aberta → em_andamento`
- `aberta → cancelada`
- `em_andamento → concluida`
- `em_andamento → cancelada`

Ordens concluídas ou canceladas são consideradas encerradas.

## Arquitetura

A aplicação é dividida em três serviços:

- Frontend React.
- API FastAPI.
- Banco de dados PostgreSQL.

Fluxo principal:

`React → FastAPI → PostgreSQL`

O backend mantém a separação entre:

- routes
- services
- repositories
- schemas
- models

## Tecnologias

### Backend
- Python 3.11
- FastAPI
- Poetry
- SQLAlchemy
- Alembic
- PostgreSQL
- Pytest
- Ruff

### Frontend
- React
- JavaScript
- Vite
- Tailwind CSS
- Biome
- Vitest
- Testing Library
- Playwright

### Infraestrutura
- Docker
- Docker Compose
- Makefile
- GitHub Actions

## Estrutura principal

```text
C216-L1/
├── .github/
│   └── workflows/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   └── Dockerfile
├── frontend/
│   ├── src/
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── e2e/
│   └── Dockerfile
├── docs/
├── .env.example
├── compose.yaml
├── Makefile
└── README.md
```

## Variáveis de ambiente

O arquivo `.env.example` contém as variáveis necessárias para execução.

Principais variáveis:

```text
POSTGRES_DB
POSTGRES_USER
POSTGRES_PASSWORD
POSTGRES_PORT
API_PORT
FRONTEND_PORT
DATABASE_URL
CORS_ORIGINS
VITE_API_URL
```

Segredos reais não devem ser versionados.

## Execução com Docker

```bash
make up-build
```

Ou:

```bash
docker compose up -d --build --wait --wait-timeout 180
```

Consultar os containers:

```bash
make ps
```

Encerrar:

```bash
make down
```

## Endereços

Frontend: `http://127.0.0.1:5173`

API: `http://127.0.0.1:8000`

Swagger: `http://127.0.0.1:8000/docs`

Health check: `http://127.0.0.1:8000/health`

## Banco de dados e migrações

As migrações são realizadas com Alembic e são aplicadas automaticamente ao iniciar a API pelo Docker Compose.

Também podem ser executadas manualmente:

```bash
make db-upgrade
```

## Makefile

```bash
make help
```

Principais comandos:

```text
make install
make up
make up-build
make down
make logs
make ps
make db-upgrade
make backend-lint
make backend-test
make frontend-check
make frontend-test
make frontend-build
make e2e
make check-all
```

## Testes

### Backend

```bash
make backend-test
```

### Frontend

```bash
make frontend-test
```

### E2E

```bash
make e2e
```

O teste E2E valida o fluxo real com frontend, API e PostgreSQL:

1. cadastro de cliente;
2. persistência após recarregar a página;
3. cadastro de ordem;
4. persistência da ordem;
5. início do atendimento;
6. conclusão;
7. data de conclusão;
8. exclusão da ordem;
9. exclusão do cliente.

## Validação completa

```bash
make check-all
```

Esse comando executa validação do Compose, Ruff, Pytest, Biome, Vitest, build do frontend e Playwright E2E.

## Integração contínua

O projeto possui GitHub Actions com três jobs:

```text
Backend
Frontend
E2E Full-stack
```

O workflow é executado na branch `projeto-final` e em Pull Requests para `main`.

## Histórico de desenvolvimento

O projeto foi desenvolvido na branch `projeto-final`, com commits progressivos para domínio, backend, banco de dados, models, schemas, repositórios, regras de negócio, rotas, frontend, integração HTTP, Docker, Makefile, testes, CI e E2E.

## Vídeo demonstrativo

Link do vídeo:

https://youtu.be/vbOgETyW4sQ

## Autor

Igor Nogueira Olivio

C216 — Sistemas Distribuídos
