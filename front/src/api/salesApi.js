import { http } from "./client";

export const salesApi = {
  list: (params) => http.get("/sales", { params, auth: true }),
  get: (id) => http.get(`/sales/${id}`, { auth: true }),
  create: (data) => http.post("/sales", data, { auth: true }),
  remove: (id) => http.del(`/sales/${id}`, { auth: true }),
};
