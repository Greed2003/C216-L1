# Escopo inicial

## Domínio

O sistema será utilizado para controlar clientes e ordens de serviço.

## Entidades

### Cliente

Campos previstos:

- id
- nome
- email
- telefone
- data de cadastro

### Ordem de serviço

Campos previstos:

- id
- cliente
- título
- descrição
- prioridade
- status
- data de abertura
- data de conclusão

## Status da ordem

Os status previstos são:

- aberta
- em andamento
- concluída
- cancelada

## Prioridades

As prioridades previstas são:

- baixa
- média
- alta

## Regras de negócio iniciais

1. Uma ordem de serviço deve estar relacionada a um cliente existente.
2. O nome do cliente é obrigatório.
3. O email do cliente não pode estar cadastrado mais de uma vez.
4. O título da ordem de serviço é obrigatório.
5. Toda ordem nova começa com o status aberta.
6. Uma ordem aberta pode passar para em andamento ou cancelada.
7. Uma ordem em andamento pode passar para concluída ou cancelada.
8. Uma ordem concluída deve possuir data de conclusão.
9. Ordens concluídas ou canceladas são consideradas encerradas.
10. Um cliente com ordens abertas ou em andamento não pode ser excluído.

## Fluxo principal

1. O usuário cadastra um cliente.
2. O usuário cria uma ordem de serviço relacionada ao cliente.
3. A ordem começa com o status aberta.
4. O usuário inicia, conclui ou cancela a ordem.
5. A aplicação apresenta filtros e um resumo das ordens cadastradas.
6. Os dados permanecem disponíveis após atualizar a página.

## Fora do escopo inicial

- autenticação de usuários;
- pagamentos;
- envio de emails;
- anexos;
- deploy em nuvem.

Esses recursos não fazem parte da primeira versão do projeto.
