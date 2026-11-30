import { vi } from "vitest";

export function createJsonResponse(body, { status = 200 } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: vi.fn().mockReturnValue("application/json"),
    },
    json: vi.fn().mockResolvedValue(body),
    text: vi.fn().mockResolvedValue(JSON.stringify(body)),
  };
}

export function createNoContentResponse() {
  return {
    ok: true,
    status: 204,
    headers: {
      get: vi.fn().mockReturnValue(null),
    },
    json: vi.fn(),
    text: vi.fn(),
  };
}
