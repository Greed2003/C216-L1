ifeq ($(OS),Windows_NT)
NPM := npm.cmd
NPX := npx.cmd
else
NPM := npm
NPX := npx
endif

COMPOSE := docker compose
FRONTEND := $(NPM) --prefix frontend

.PHONY: help install up up-build down logs ps db-upgrade compose-check backend-format backend-lint backend-test frontend-format frontend-check frontend-test frontend-build playwright-install e2e check-all

help:
	@echo Comandos disponiveis:
	@echo   make install          - instala as dependencias
	@echo   make up               - inicia os containers
	@echo   make up-build         - constroi e inicia os containers
	@echo   make down             - encerra os containers
	@echo   make logs             - acompanha os logs
	@echo   make ps               - exibe os containers
	@echo   make db-upgrade       - aplica as migracoes
	@echo   make backend-test     - executa os testes do backend
	@echo   make frontend-test    - executa os testes do frontend
	@echo   make e2e              - executa o teste full-stack
	@echo   make check-all        - executa toda a validacao

install:
	cd backend && poetry install
	$(FRONTEND) ci

up:
	$(COMPOSE) up -d --wait --wait-timeout 180

up-build:
	$(COMPOSE) up -d --build --wait --wait-timeout 180

down:
	$(COMPOSE) down --remove-orphans

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

db-upgrade:
	$(COMPOSE) exec -T api poetry run alembic upgrade head

compose-check:
	$(COMPOSE) config --quiet

backend-format:
	cd backend && poetry run ruff format .

backend-lint:
	cd backend && poetry run ruff check .

backend-test:
	cd backend && poetry run pytest

frontend-format:
	$(FRONTEND) run format

frontend-check:
	$(FRONTEND) run check

frontend-test:
	$(FRONTEND) run test

frontend-build:
	$(FRONTEND) run build

playwright-install:
	cd frontend && $(NPX) playwright install chromium

e2e: up-build playwright-install
	$(FRONTEND) run test:e2e

check-all: compose-check backend-lint backend-test frontend-check frontend-test frontend-build e2e
