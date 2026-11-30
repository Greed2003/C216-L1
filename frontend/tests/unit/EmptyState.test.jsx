import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "../../src/components/EmptyState";

describe("EmptyState", () => {
  it("exibe título e descrição", () => {
    render(
      <EmptyState
        title="Nenhum cliente carregado"
        description="Cadastre o primeiro cliente."
      />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Nenhum cliente carregado",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Cadastre o primeiro cliente."),
    ).toBeInTheDocument();
  });
});
