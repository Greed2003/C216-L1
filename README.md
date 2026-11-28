# Sistema de Gestão de Ordens de Serviço

Projeto Final da disciplina C216 — Sistemas Distribuídos.

## Objetivo

Desenvolver uma aplicação web para cadastrar clientes e controlar ordens de serviço durante todo o atendimento.

A aplicação permitirá acompanhar a situação de cada ordem, sua prioridade, o cliente relacionado e as datas de abertura e conclusão.

## Problema

O controle de ordens de serviço realizado por anotações ou planilhas pode dificultar a consulta dos atendimentos, a identificação de serviços pendentes e o acompanhamento do histórico de cada cliente.

O sistema centralizará essas informações em uma aplicação web com persistência em banco de dados.

## Funcionalidades planejadas

- Cadastrar, consultar, editar e excluir clientes.
- Cadastrar, consultar, editar e excluir ordens de serviço.
- Relacionar cada ordem a um cliente.
- Alterar o status de uma ordem.
- Definir prioridade baixa, média ou alta.
- Filtrar ordens por status, prioridade e cliente.
- Exibir um resumo da quantidade de ordens por status.
- Manter os dados após atualizar a página.
- Exibir mensagens de carregamento, sucesso e erro.

## Tecnologias

### Backend

- Python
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

## Estado do projeto

Em desenvolvimento.
