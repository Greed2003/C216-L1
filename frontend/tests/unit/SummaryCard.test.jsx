import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SummaryCard } from "../../src/components/SummaryCard";

describe("SummaryCard", () => {
  it("exibe os dados do indicador", () => {
    render(
      <SummaryCard
        label="Ordens abertas"
        value={4}
        description="Aguardando atendimento"
      />,
    );

    expect(screen.getByText("Ordens abertas")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Aguardando atendimento")).toBeInTheDocument();
  });
});
