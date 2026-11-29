import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, request } from "../../src/services/http";
import { createJsonResponse, createNoContentResponse } from "../helpers/fetch";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("request", () => {
  it("devolve o JSON de uma resposta bem-sucedida", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse({ status: "ok" }));

    vi.stubGlobal("fetch", fetchMock);

    const result = await request("/health");

    expect(result).toEqual({ status: "ok" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("transforma erro HTTP em ApiError", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          createJsonResponse(
            { detail: "Cliente não encontrado." },
            { status: 404 },
          ),
        ),
    );

    await expect(request("/clients/999")).rejects.toMatchObject({
      name: "ApiError",
      message: "Cliente não encontrado.",
      status: 404,
    });
  });

  it("informa quando não consegue conectar à API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(request("/health")).rejects.toEqual(
      expect.objectContaining({
        name: "ApiError",
        message: "Não foi possível conectar à API.",
      }),
    );
  });

  it("devolve null para respostas sem conteúdo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(createNoContentResponse()),
    );

    await expect(
      request("/clients/1", {
        method: "DELETE",
      }),
    ).resolves.toBeNull();
  });

  it("expõe uma classe específica para erros da API", () => {
    const error = new ApiError("Erro", { status: 409 });

    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(409);
  });
});
