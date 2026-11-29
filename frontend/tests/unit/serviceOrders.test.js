import { afterEach, describe, expect, it, vi } from "vitest";

import {
  changeServiceOrderStatus,
  createServiceOrder,
  deleteServiceOrder,
  listServiceOrders,
} from "../../src/services/serviceOrders";
import { createJsonResponse, createNoContentResponse } from "../helpers/fetch";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("serviço de ordens", () => {
  it("lista ordens com filtros", async () => {
    const fetchMock = vi.fn().mockResolvedValue(createJsonResponse([]));

    vi.stubGlobal("fetch", fetchMock);

    await listServiceOrders({
      skip: 0,
      limit: 10,
      clientId: 2,
      status: "em_andamento",
      priority: "alta",
    });

    const url = new URL(fetchMock.mock.calls[0][0]);

    expect(url.pathname).toBe("/service-orders/");
    expect(url.searchParams.get("client_id")).toBe("2");
    expect(url.searchParams.get("status")).toBe("em_andamento");
    expect(url.searchParams.get("priority")).toBe("alta");
    expect(url.searchParams.get("limit")).toBe("10");
  });

  it("cadastra uma ordem", async () => {
    const payload = {
      client_id: 1,
      title: "Manutenção preventiva",
      description: "Verificação geral do equipamento.",
      priority: "alta",
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        createJsonResponse({ id: 1, ...payload }, { status: 201 }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await createServiceOrder(payload);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/service-orders/",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(payload),
      }),
    );
  });

  it("altera o status de uma ordem", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      createJsonResponse({
        id: 1,
        status: "em_andamento",
      }),
    );

    vi.stubGlobal("fetch", fetchMock);

    await changeServiceOrderStatus(1, "em_andamento");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/service-orders/1/status",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          status: "em_andamento",
        }),
      }),
    );
  });

  it("exclui uma ordem", async () => {
    const fetchMock = vi.fn().mockResolvedValue(createNoContentResponse());

    vi.stubGlobal("fetch", fetchMock);

    await expect(deleteServiceOrder(1)).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8000/service-orders/1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
