import { http } from "./client";

export const reportsApi = {
  dashboard: () => http.get("/reports/dashboard", { auth: true }),
  clientsByCity: (city) => http.get("/reports/clients-by-city", { params: { city }, auth: true }),
  toursByStartDate: (start_date) =>
    http.get("/reports/tours-by-start-date", { params: { start_date }, auth: true }),
  hotTours: (current_date) =>
    http.get("/reports/hot-tours", { params: { current_date }, auth: true }),
  discountLosses: () => http.get("/reports/discount-losses", { auth: true }),
  mostExpensive: (current_date) =>
    http.get("/reports/most-expensive-tour", { params: { current_date }, auth: true }),
  mostPopular: (limit) => http.get("/reports/most-popular-tours", { params: { limit }, auth: true }),
};
