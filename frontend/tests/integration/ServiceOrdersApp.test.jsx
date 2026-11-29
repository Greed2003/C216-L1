import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import {
  createClient,
  deleteClient,
  listClients,
  updateClient,
} from "../../src/services/clients";
import {
  changeServiceOrderStatus,
  createServiceOrder,
  deleteServiceOrder,
  listServiceOrders,
  updateServiceOrder,
} from "../../src/services/serviceOrders";

vi.mock("../../src/services/clients", () => ({
  listClients: vi.fn(),
  createClient: vi.fn(),
  updateClient: vi.fn(),
  deleteClient: vi.fn(),
}));

vi.mock("../../src/services/serviceOrders", () => ({
  listServiceOrders: vi.fn(),
  createServiceOrder: vi.fn(),
  updateServiceOrder: vi.fn(),
  changeServiceOrderStatus: vi.fn(),
  deleteServiceOrder: vi.fn(),
}));

const client = {
  id: 1,
  name: "Maria Silva",
  email: "maria@example.com",
  phone: "35999999999",
  created_at: "2026-01-01T10:00:00Z",
};

const serviceOrder = {
  id: 10,
  client_id: 1,
  title: "Troca de componente",
  description: "Componente danificado.",
  priority: "alta",
  status: "aberta",
  opened_at: "2026-01-01T10:00:00Z",
  completed_at: null,
};

beforeEach(() => {
  vi.resetAllMocks();

  listClients.mockResolvedValue([client]);
  listServiceOrders.mockResolvedValue([]);
});

async function openServiceOrders(user) {
  await user.click(
    screen.getByRole("button", {
      name: "Ordens de serviço",
    }),
  );
}

describe("integração das ordens de serviço", () => {
  it("atualiza os indicadores conforme os status", async () => {
    listServiceOrders.mockResolvedValue([
      serviceOrder,
      {
        ...serviceOrder,
        id: 11,
        title: "Ordem em execução",
        status: "em_andamento",
      },
      {
        ...serviceOrder,
        id: 12,
        title: "Ordem finalizada",
        status: "concluida",
        completed_at: "2026-01-02T10:00:00Z",
      },
    ]);

    render(<App />);

    await waitFor(() => {
      expect(listServiceOrders).toHaveBeenCalledOnce();
    });

    const openCard = screen.getByText("Ordens abertas").closest("article");

    const inProgressCard = screen.getByText("Em andamento").closest("article");

    const completedCard = screen.getByText("Concluídas").closest("article");

    expect(within(openCard).getByText("1")).toBeInTheDocument();

    expect(within(inProgressCard).getByText("1")).toBeInTheDocument();

    expect(within(completedCard).getByText("1")).toBeInTheDocument();
  });

  it("cadastra uma ordem de serviço", async () => {
    const user = userEvent.setup();

    createServiceOrder.mockResolvedValue(serviceOrder);

    render(<App />);

    await openServiceOrders(user);

    await user.type(screen.getByLabelText("Título"), "Troca de componente");

    await user.type(
      screen.getByLabelText("Descrição"),
      "Componente danificado.",
    );

    await user.selectOptions(
      screen.getByLabelText("Prioridade da ordem"),
      "alta",
    );

    await user.click(
      screen.getByRole("button", {
        name: "Cadastrar ordem",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Troca de componente",
      }),
    ).toBeInTheDocument();

    expect(createServiceOrder).toHaveBeenCalledWith({
      client_id: 1,
      title: "Troca de componente",
      description: "Componente danificado.",
      priority: "alta",
    });
  });

  it("altera o status de uma ordem", async () => {
    const user = userEvent.setup();

    listServiceOrders.mockResolvedValue([serviceOrder]);

    changeServiceOrderStatus.mockResolvedValue({
      ...serviceOrder,
      status: "em_andamento",
    });

    render(<App />);

    await openServiceOrders(user);

    await screen.findByRole("heading", {
      name: "Troca de componente",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Iniciar Troca de componente",
      }),
    );

    expect(changeServiceOrderStatus).toHaveBeenCalledWith(
      serviceOrder.id,
      "em_andamento",
    );

    const orderArticle = screen
      .getByRole("heading", {
        name: "Troca de componente",
      })
      .closest("article");

    expect(within(orderArticle).getByText("Em andamento")).toBeInTheDocument();
  });

  it("filtra as ordens pelo status", async () => {
    const user = userEvent.setup();

    const completedOrder = {
      ...serviceOrder,
      id: 11,
      title: "Ordem finalizada",
      status: "concluida",
      completed_at: "2026-01-02T10:00:00Z",
    };

    listServiceOrders.mockResolvedValue([serviceOrder, completedOrder]);

    render(<App />);

    await openServiceOrders(user);

    await screen.findByRole("heading", {
      name: "Troca de componente",
    });

    await user.selectOptions(
      screen.getByLabelText("Filtrar por status"),
      "concluida",
    );

    expect(
      screen.getByRole("heading", {
        name: "Ordem finalizada",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Troca de componente",
      }),
    ).not.toBeInTheDocument();
  });

  it("edita e exclui uma ordem", async () => {
    const user = userEvent.setup();

    const updatedOrder = {
      ...serviceOrder,
      title: "Componente substituído",
    };

    listServiceOrders.mockResolvedValue([serviceOrder]);

    updateServiceOrder.mockResolvedValue(updatedOrder);

    deleteServiceOrder.mockResolvedValue(null);

    render(<App />);

    await openServiceOrders(user);

    await screen.findByRole("heading", {
      name: "Troca de componente",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Editar Troca de componente",
      }),
    );

    const titleInput = screen.getByLabelText("Título");

    await user.clear(titleInput);

    await user.type(titleInput, "Componente substituído");

    await user.click(
      screen.getByRole("button", {
        name: "Salvar alterações",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Componente substituído",
      }),
    ).toBeInTheDocument();

    expect(updateServiceOrder).toHaveBeenCalledWith(serviceOrder.id, {
      title: "Componente substituído",
      description: "Componente danificado.",
      priority: "alta",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Excluir Componente substituído",
      }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", {
          name: "Componente substituído",
        }),
      ).not.toBeInTheDocument();
    });

    expect(deleteServiceOrder).toHaveBeenCalledWith(serviceOrder.id);
  });
});
