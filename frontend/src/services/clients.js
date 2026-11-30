import { buildQuery, request } from "./http";

export function listClients({ skip = 0, limit = 100 } = {}) {
  const query = buildQuery({ skip, limit });

  return request(`/clients/${query}`);
}

export function getClient(clientId) {
  return request(`/clients/${clientId}`);
}

export function createClient(data) {
  return request("/clients/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateClient(clientId, data) {
  return request(`/clients/${clientId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function deleteClient(clientId) {
  return request(`/clients/${clientId}`, {
    method: "DELETE",
  });
}
