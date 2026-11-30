const configuredApiUrl =
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export const API_URL = configuredApiUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status = null, details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function getErrorMessage(payload) {
  if (payload !== null && typeof payload === "object" && "detail" in payload) {
    const { detail } = payload;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      const messages = detail.map((item) => item?.msg).filter(Boolean);

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }
  }

  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  return "Não foi possível concluir a solicitação.";
}

export function buildQuery(parameters = {}) {
  const searchParameters = new URLSearchParams();

  for (const [key, value] of Object.entries(parameters)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    searchParameters.set(key, String(value));
  }

  const query = searchParameters.toString();

  return query ? `?${query}` : "";
}

export async function request(path, options = {}) {
  const hasBody = options.body !== undefined;
  const headers = {
    ...(hasBody ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new ApiError("Não foi possível conectar à API.", { details: error });
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";

  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload), {
      status: response.status,
      details: payload,
    });
  }

  return payload;
}
