import { buildQuery, request } from "./http";

export function listServiceOrders({
  skip = 0,
  limit = 100,
  clientId,
  status,
  priority,
} = {}) {
  const query = buildQuery({
    skip,
    limit,
    client_id: clientId,
    status,
    priority,
  });

  return request(`/service-orders/${query}`);
}

export function getServiceOrder(serviceOrderId) {
  return request(`/service-orders/${serviceOrderId}`);
}

export function createServiceOrder(data) {
  return request("/service-orders/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateServiceOrder(serviceOrderId, data) {
  return request(`/service-orders/${serviceOrderId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function changeServiceOrderStatus(serviceOrderId, status) {
  return request(`/service-orders/${serviceOrderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteServiceOrder(serviceOrderId) {
  return request(`/service-orders/${serviceOrderId}`, {
    method: "DELETE",
  });
}
