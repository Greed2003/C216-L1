# Sistema de GestÃ£o de Ordens de ServiÃ§o

Projeto Final da disciplina C216 â€” Sistemas DistribuÃ­dos.

## Objetivo

Desenvolver uma aplicaÃ§Ã£o web full-stack para cadastrar clientes e controlar ordens de serviÃ§o durante todo o atendimento.

O sistema centraliza os dados dos clientes, permite acompanhar cada ordem, definir prioridade, alterar o status e consultar os atendimentos por filtros.

## Problema

O acompanhamento de ordens de serviÃ§o por anotaÃ§Ãµes ou planilhas pode dificultar a consulta dos atendimentos, a identificaÃ§Ã£o de serviÃ§os pendentes e o acompanhamento do histÃ³rico.

A aplicaÃ§Ã£o reÃºne essas informaÃ§Ãµes em um Ãºnico sistema com persistÃªncia em PostgreSQL.

## Funcionalidades

### Clientes

- Cadastro de clientes.
- Consulta de clientes.
- EdiÃ§Ã£o de nome, e-mail e telefone.
- ExclusÃ£o de clientes.
- ValidaÃ§Ã£o de e-mail.
- Bloqueio de e-mail duplicado.
- Bloqueio da exclusÃ£o quando o cliente possui ordens ativas.

### Ordens de serviÃ§o

- Cadastro de ordens relacionadas a um cliente.
- Consulta e listagem.
- EdiÃ§Ã£o de tÃ­tulo, descriÃ§Ã£o e prioridade.
- ExclusÃ£o.
- Prioridades baixa, mÃ©dia e alta.
- Filtros por cliente, status e prioridade.
- Data de abertura.
- Data automÃ¡tica de conclusÃ£o.
- Resumo das ordens no painel principal.

### Fluxo de status

Toda ordem nova comeÃ§a como `aberta`.

TransiÃ§Ãµes permitidas:

- `aberta â†’ em_andamento`
- `aberta â†’ cancelada`
- `em_andamento â†’ concluida`
- `em_andamento â†’ cancelada`

Ordens concluÃ­das ou canceladas sÃ£o consideradas encerradas.

## Arquitetura

A aplicaÃ§Ã£o Ã© dividida em trÃªs serviÃ§os:

- Frontend React.
- API FastAPI.
- Banco de dados PostgreSQL.

Fluxo principal:

`React â†’ FastAPI â†’ PostgreSQL`

O backend mantÃ©m a separaÃ§Ã£o entre:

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
â”œâ”€â”€ .github/
â”‚   â””â”€â”€ workflows/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ alembic/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ api/
â”‚   â”‚   â”œâ”€â”€ core/
â”‚   â”‚   â”œâ”€â”€ database/
â”‚   â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”œâ”€â”€ repositories/
â”‚   â”‚   â”œâ”€â”€ schemas/
â”‚   â”‚   â””â”€â”€ services/
â”‚   â”œâ”€â”€ tests/
â”‚   â””â”€â”€ Dockerfile
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ tests/
â”‚   â”‚   â”œâ”€â”€ unit/
â”‚   â”‚   â”œâ”€â”€ integration/
â”‚   â”‚   â””â”€â”€ e2e/
â”‚   â””â”€â”€ Dockerfile
â”œâ”€â”€ docs/
â”œâ”€â”€ .env.example
â”œâ”€â”€ compose.yaml
â”œâ”€â”€ Makefile
â””â”€â”€ README.md
```

## VariÃ¡veis de ambiente

O arquivo `.env.example` contÃ©m as variÃ¡veis necessÃ¡rias para execuÃ§Ã£o.

Principais variÃ¡veis:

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

Segredos reais nÃ£o devem ser versionados.

## ExecuÃ§Ã£o com Docker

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

## EndereÃ§os

Frontend: `http://127.0.0.1:5173`

API: `http://127.0.0.1:8000`

Swagger: `http://127.0.0.1:8000/docs`

Health check: `http://127.0.0.1:8000/health`

## Banco de dados e migraÃ§Ãµes

As migraÃ§Ãµes sÃ£o realizadas com Alembic e sÃ£o aplicadas automaticamente ao iniciar a API pelo Docker Compose.

TambÃ©m podem ser executadas manualmente:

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
2. persistÃªncia apÃ³s recarregar a pÃ¡gina;
3. cadastro de ordem;
4. persistÃªncia da ordem;
5. inÃ­cio do atendimento;
6. conclusÃ£o;
7. data de conclusÃ£o;
8. exclusÃ£o da ordem;
9. exclusÃ£o do cliente.

## ValidaÃ§Ã£o completa

```bash
make check-all
```

Esse comando executa validaÃ§Ã£o do Compose, Ruff, Pytest, Biome, Vitest, build do frontend e Playwright E2E.

## IntegraÃ§Ã£o contÃ­nua

O projeto possui GitHub Actions com trÃªs jobs:

```text
Backend
Frontend
E2E Full-stack
```

O workflow Ã© executado na branch `projeto-final` e em Pull Requests para `main`.

## HistÃ³rico de desenvolvimento

O projeto foi desenvolvido na branch `projeto-final`, com commits progressivos para domÃ­nio, backend, banco de dados, models, schemas, repositÃ³rios, regras de negÃ³cio, rotas, frontend, integraÃ§Ã£o HTTP, Docker, Makefile, testes, CI e E2E.

## VÃ­deo demonstrativo

Link do vÃ­deo:

https://youtu.be/vbOgETyW4sQ

## Autor

Igor Nogueira Olivio

C216 â€” Sistemas DistribuÃ­dos
