import { http } from "./client";

export const authApi = {
  login: (login, password) => http.post("/auth/login", { login, password }),
  me: () => http.get("/auth/me", { auth: true }),
};
