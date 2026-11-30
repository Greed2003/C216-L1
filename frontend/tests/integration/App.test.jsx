import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import {
  createClient,
  deleteClient,
  listClients,
  updateClient,
} from "../../src/services/clients";

vi.mock("../../src/services/clients", () => ({
  listClients: vi.fn(),
  createClient: vi.fn(),
  updateClient: vi.fn(),
  deleteClient: vi.fn(),
}));

const client = {
  id: 1,
  name: "Maria Silva",
  email: "maria@example.com",
  phone: "35999999999",
  created_at: "2026-01-01T10:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  listClients.mockResolvedValue([]);
});

describe("App", () => {
  it("exibe a visão geral inicialmente", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "Visão geral dos atendimentos",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Visão geral",
      }),
    ).toHaveAttribute("aria-current", "page");

    await waitFor(() => {
      expect(listClients).toHaveBeenCalledOnce();
    });
  });

  it("carrega os clientes da API", async () => {
    const user = userEvent.setup();

    listClients.mockResolvedValue([client]);

    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: "Clientes",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Maria Silva",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("maria@example.com")).toBeInTheDocument();
  });

  it("cadastra um cliente e atualiza a lista", async () => {
    const user = userEvent.setup();

    createClient.mockResolvedValue(client);

    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: "Clientes",
      }),
    );

    await user.type(screen.getByLabelText("Nome"), "Maria Silva");

    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");

    await user.type(screen.getByLabelText("Telefone"), "35999999999");

    await user.click(
      screen.getByRole("button", {
        name: "Cadastrar cliente",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Maria Silva",
      }),
    ).toBeInTheDocument();

    expect(createClient).toHaveBeenCalledWith({
      name: "Maria Silva",
      email: "maria@example.com",
      phone: "35999999999",
    });
  });

  it("mantém os dados quando o cadastro falha", async () => {
    const user = userEvent.setup();

    createClient.mockRejectedValue(
      new Error("Já existe um cliente cadastrado com este email."),
    );

    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: "Clientes",
      }),
    );

    await user.type(screen.getByLabelText("Nome"), "Maria Silva");

    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");

    await user.type(screen.getByLabelText("Telefone"), "35999999999");

    await user.click(
      screen.getByRole("button", {
        name: "Cadastrar cliente",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já existe um cliente cadastrado com este email.",
    );

    expect(screen.getByLabelText("Nome")).toHaveValue("Maria Silva");

    expect(screen.getByLabelText("E-mail")).toHaveValue("maria@example.com");
  });

  it("edita um cliente cadastrado", async () => {
    const user = userEvent.setup();
    const updatedClient = {
      ...client,
      name: "Maria Souza",
      phone: "35988888888",
    };

    listClients.mockResolvedValue([client]);
    updateClient.mockResolvedValue(updatedClient);

    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: "Clientes",
      }),
    );

    await screen.findByRole("heading", {
      name: "Maria Silva",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Editar Maria Silva",
      }),
    );

    const nameInput = screen.getByLabelText("Nome");
    const phoneInput = screen.getByLabelText("Telefone");

    await user.clear(nameInput);
    await user.type(nameInput, "Maria Souza");

    await user.clear(phoneInput);
    await user.type(phoneInput, "35988888888");

    await user.click(
      screen.getByRole("button", {
        name: "Salvar alterações",
      }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Maria Souza",
      }),
    ).toBeInTheDocument();

    expect(updateClient).toHaveBeenCalledWith(client.id, {
      name: "Maria Souza",
      email: "maria@example.com",
      phone: "35988888888",
    });
  });

  it("exclui um cliente cadastrado", async () => {
    const user = userEvent.setup();

    listClients.mockResolvedValue([client]);
    deleteClient.mockResolvedValue(null);

    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: "Clientes",
      }),
    );

    await screen.findByRole("heading", {
      name: "Maria Silva",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Excluir Maria Silva",
      }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", {
          name: "Maria Silva",
        }),
      ).not.toBeInTheDocument();
    });

    expect(deleteClient).toHaveBeenCalledWith(client.id);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Cliente excluído com sucesso.",
    );
  });
});
