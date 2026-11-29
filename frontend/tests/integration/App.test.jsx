import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import App from "../../src/App";

describe("App", () => {
  it("exibe a visão geral inicialmente", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "Visão geral dos atendimentos",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Visão geral" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("permite navegar entre clientes e ordens", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole("button", { name: "Clientes" }));

    expect(
      screen.getByRole("heading", {
        name: "Nenhum cliente carregado",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Clientes" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Ordens de serviço",
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Nenhuma ordem carregada",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Ordens de serviço",
      }),
    ).toHaveAttribute("aria-current", "page");
  });
});
