import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createClient,
  deleteClient,
  listClients,
  updateClient,
} from "../../src/services/clients";
import { createJsonResponse, createNoContentResponse } from "../helpers/fetch";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("serviço de clientes", () => {
  it("lista clientes com paginação", async () => {
    const fetchMock = vi.fn().mockResolvedValue(createJsonResponse([]));

    vi.stubGlobal("fetch", fetchMock);

    await listClients({ skip: 10, limit: 20 });

    const url = new URL(fetchMock.mock.calls[0][0]);

    expect(url.pathname).toBe("/clients/");
    expect(url.searchParams.get("skip")).toBe("10");
    expect(url.searchParams.get("limit")).toBe("20");
  });

  it("cadastra um cliente", async () => {
    const payload = {
      name: "Maria Silva",
      email: "maria@example.com",
      phone: "35999999999",
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        createJsonResponse({ id: 1, ...payload }, { status: 201 }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await createClient(payload);

    expect(fetchMock).toHaveBeenCalledWith("http://127.0.0.1:8000/clients/", {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" },
    });
  });

  it("atualiza um cliente", async () => {
    const changes = { name: "Maria Souza" };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse({ id: 1, ...changes }));

    vi.stubGlobal("fetch", fetchMock);

    await updateClient(1, changes);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/clients/1",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    );
  });

  it("exclui um cliente", async () => {
    const fetchMock = vi.fn().mockResolvedValue(createNoContentResponse());

    vi.stubGlobal("fetch", fetchMock);

    await expect(deleteClient(1)).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/clients/1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
