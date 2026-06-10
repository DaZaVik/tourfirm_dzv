import { http } from "./client";

export const toursApi = {
  list: (params) => http.get("/tours", { params }),
  get: (id) => http.get(`/tours/${id}`),
  // Детальная карточка для CRM: с клиентами и продажами, требует авторизации.
  getDetail: (id) => http.get(`/tours/${id}/detail`, { auth: true }),
  search: (params) => http.get("/tours/search", { params }),
  popular: () => http.get("/popular"),
  create: (data) => http.post("/tours", data, { auth: true }),
  update: (id, data) => http.put(`/tours/${id}`, data, { auth: true }),
  remove: (id) => http.del(`/tours/${id}`, { auth: true }),
};
