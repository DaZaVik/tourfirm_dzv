import { http } from "./client";

export const clientsApi = {
  list: (params) => http.get("/clients", { params, auth: true }),
  get: (id) => http.get(`/clients/${id}`, { auth: true }),
  create: (data) => http.post("/clients", data, { auth: true }),
  update: (id, data) => http.put(`/clients/${id}`, data, { auth: true }),
  remove: (id) => http.del(`/clients/${id}`, { auth: true }),
  assignTour: (clientId, tourId) =>
    http.put(`/clients/${clientId}/assign-tour/${tourId}`, undefined, { auth: true }),
  removeTour: (clientId) => http.del(`/clients/${clientId}/tour`, { auth: true }),
  recommended: (id) => http.get(`/clients/${id}/recommended-tours`, { auth: true }),
};

// Публичная заявка с сайта создаёт клиента (без авторизации).
export const requestApi = {
  create: (data) => http.post("/requests", data),
};
