import { expect, test } from "@playwright/test";

test("executa o fluxo completo com persistência real", async ({
  page,
}) => {
  const suffix = Date.now();
  const clientName = `Cliente E2E ${suffix}`;
  const email = `cliente.e2e.${suffix}@example.com`;
  const serviceOrderTitle = `Ordem E2E ${suffix}`;

  await page.goto("/");

  await page
    .getByRole("button", {
      name: "Clientes",
    })
    .click();

  await page.getByLabel("Nome").fill(clientName);
  await page.getByLabel("E-mail").fill(email);
  await page
    .getByLabel("Telefone")
    .fill("35999999999");

  await page
    .getByRole("button", {
      name: "Cadastrar cliente",
    })
    .click();

  const clientHeading = page.getByRole("heading", {
    name: clientName,
  });

  await expect(clientHeading).toBeVisible();

  await page.reload();

  await page
    .getByRole("button", {
      name: "Clientes",
    })
    .click();

  await expect(clientHeading).toBeVisible();

  await page
    .getByRole("button", {
      name: "Ordens de serviço",
    })
    .click();

  await page
    .getByLabel("Cliente", {
      exact: true,
    })
    .selectOption({
      label: clientName,
    });

  await page
    .getByLabel("Título")
    .fill(serviceOrderTitle);

  await page
    .getByLabel("Descrição")
    .fill("Ordem criada pelo teste E2E.");

  await page
    .getByLabel("Prioridade da ordem")
    .selectOption("alta");

  await page
    .getByRole("button", {
      name: "Cadastrar ordem",
    })
    .click();

  const serviceOrderHeading = page.getByRole(
    "heading",
    {
      name: serviceOrderTitle,
    },
  );

  await expect(serviceOrderHeading).toBeVisible();

  await page.reload();

  await page
    .getByRole("button", {
      name: "Ordens de serviço",
    })
    .click();

  await expect(serviceOrderHeading).toBeVisible();

  const serviceOrderCard = page
    .locator("article")
    .filter({
      has: serviceOrderHeading,
    });

  await serviceOrderCard
    .getByRole("button", {
      name: `Iniciar ${serviceOrderTitle}`,
    })
    .click();

  await expect(
    serviceOrderCard.getByText("Em andamento", {
      exact: true,
    }),
  ).toBeVisible();

  await serviceOrderCard
    .getByRole("button", {
      name: `Concluir ${serviceOrderTitle}`,
    })
    .click();

  await expect(
    serviceOrderCard.getByText("Concluída", {
      exact: true,
    }),
  ).toBeVisible();

  await expect(
    serviceOrderCard.getByText("Concluída em", {
      exact: true,
    }),
  ).toBeVisible();

  await serviceOrderCard
    .getByRole("button", {
      name: `Excluir ${serviceOrderTitle}`,
    })
    .click();

  await expect(serviceOrderHeading).toHaveCount(0);

  await page
    .getByRole("button", {
      name: "Clientes",
    })
    .click();

  await expect(clientHeading).toBeVisible();

  const clientCard = page
    .locator("article")
    .filter({
      has: clientHeading,
    });

  await clientCard
    .getByRole("button", {
      name: `Excluir ${clientName}`,
    })
    .click();

  await expect(clientHeading).toHaveCount(0);
});
