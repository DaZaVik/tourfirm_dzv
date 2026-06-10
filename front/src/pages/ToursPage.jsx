import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { toursApi } from "../api/toursApi";
import TourCard from "../components/TourCard";
import Icon from "../components/Icon";
import { Loader, EmptyState, Field } from "../components/ui";
import { plural } from "../utils/format";

const TOUR_TYPES = [
  "пляжный",
  "экскурсионный",
  "люкс",
  "активный",
  "гастрономический",
  "лечебный",
];

const SORT_OPTIONS = [
  { value: "start_date", label: "по дате начала" },
  { value: "price", label: "по цене" },
  { value: "popularity", label: "по популярности" },
  { value: "available_count", label: "по наличию" },
];

const ORDER_OPTIONS = [
  { value: "asc", label: "по возр." },
  { value: "desc", label: "по убыв." },
];

const EMPTY_FILTERS = {
  city: "",
  start_date: "",
  end_date: "",
  min_price: "",
  max_price: "",
  tour_type: "",
  services: "",
  available_only: false,
  hot_only: false,
  sort_by: "start_date",
  order: "asc",
};

export default function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Начальные значения из URL (приходят с главной)
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    city: searchParams.get("city") || "",
    start_date: searchParams.get("start_date") || "",
    max_price: searchParams.get("max_price") || "",
  }));

  const [tours, setTours] = useState(null); // null = загружается
  const debounceRef = useRef(null);

  // Синхронизация основных фильтров в URL
  const syncUrl = useCallback(
    (f) => {
      const next = new URLSearchParams();
      if (f.city) next.set("city", f.city);
      if (f.start_date) next.set("start_date", f.start_date);
      if (f.max_price) next.set("max_price", f.max_price);
      setSearchParams(next, { replace: true });
    },
    [setSearchParams]
  );

  // Запрос туров с debounce
  const fetchTours = useCallback((f) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setTours(null);
      const params = {};
      if (f.city) params.city = f.city;
      if (f.start_date) params.start_date = f.start_date;
      if (f.end_date) params.end_date = f.end_date;
      if (f.min_price) params.min_price = Number(f.min_price);
      if (f.max_price) params.max_price = Number(f.max_price);
      if (f.tour_type) params.tour_type = f.tour_type;
      if (f.services) params.services = f.services;
      if (f.available_only) params.available_only = true;
      if (f.hot_only) params.hot_only = true;
      if (f.sort_by) params.sort_by = f.sort_by;
      if (f.order) params.order = f.order;
      try {
        const data = await toursApi.list(params);
        setTours(Array.isArray(data) ? data : []);
      } catch {
        setTours([]);
      }
    }, 350);
  }, []);

  useEffect(() => {
    fetchTours(filters);
    syncUrl(filters);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  function set(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function reset() {
    setFilters({ ...EMPTY_FILTERS });
  }

  const count = Array.isArray(tours) ? tours.length : 0;

  return (
    <>
      {/* Шапка страницы */}
      <section style={{ padding: "40px 0 0" }}>
        <div className="container">
          <span className="eyebrow">
            <Icon name="ticket" size={14} /> Все направления
          </span>
          <h1 className="section__title" style={{ textAlign: "left", marginTop: 6 }}>
            Каталог путёвок
          </h1>
          <p className="section__subtitle" style={{ textAlign: "left" }}>
            Выбирайте туры по городу, датам, цене и типу отдыха. Найдите идеальное путешествие.
          </p>
        </div>
      </section>

      {/* Блок фильтров */}
      <section style={{ padding: "24px 0 0" }}>
        <div className="container">
          <div className="filters">
            <div className="filters__grid">
              <Field label="Город / направление">
                <input
                  className="input"
                  placeholder="Например, Сочи"
                  value={filters.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </Field>

              <Field label="Дата начала от">
                <input
                  type="date"
                  className="input"
                  value={filters.start_date}
                  onChange={(e) => set("start_date", e.target.value)}
                />
              </Field>

              <Field label="Дата конца до">
                <input
                  type="date"
                  className="input"
                  value={filters.end_date}
                  onChange={(e) => set("end_date", e.target.value)}
                />
              </Field>

              <Field label="Цена от, ₽">
                <input
                  type="number"
                  className="input"
                  placeholder="0"
                  min={0}
                  value={filters.min_price}
                  onChange={(e) => set("min_price", e.target.value)}
                />
              </Field>

              <Field label="Цена до, ₽">
                <input
                  type="number"
                  className="input"
                  placeholder="500 000"
                  min={0}
                  value={filters.max_price}
                  onChange={(e) => set("max_price", e.target.value)}
                />
              </Field>

              <Field label="Тип путёвки">
                <select
                  className="select"
                  value={filters.tour_type}
                  onChange={(e) => set("tour_type", e.target.value)}
                >
                  <option value="">Все типы</option>
                  {TOUR_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Услуги">
                <input
                  className="input"
                  placeholder="Например, бассейн, Wi-Fi"
                  value={filters.services}
                  onChange={(e) => set("services", e.target.value)}
                />
              </Field>
            </div>

            {/* Вторая строка: чекбоксы + сортировка */}
            <div
              className="row wrap"
              style={{ gap: 20, marginTop: 16, alignItems: "center" }}
            >
              <label
                style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none" }}
              >
                <input
                  type="checkbox"
                  checked={filters.available_only}
                  onChange={(e) => set("available_only", e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: "var(--brand)", cursor: "pointer" }}
                />
                <span style={{ fontSize: "0.9rem" }}>Только в наличии</span>
              </label>

              <label
                style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none" }}
              >
                <input
                  type="checkbox"
                  checked={filters.hot_only}
                  onChange={(e) => set("hot_only", e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: "var(--brand)", cursor: "pointer" }}
                />
                <span style={{ fontSize: "0.9rem" }}>
                  <Icon name="fire" size={13} /> Только горящие
                </span>
              </label>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
                <span className="muted" style={{ fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                  Сортировка:
                </span>
                <select
                  className="select"
                  style={{ minWidth: 170 }}
                  value={filters.sort_by}
                  onChange={(e) => set("sort_by", e.target.value)}
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  style={{ minWidth: 110 }}
                  value={filters.order}
                  onChange={(e) => set("order", e.target.value)}
                >
                  {ORDER_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="btn btn--ghost btn--sm"
                onClick={reset}
                type="button"
                style={{ whiteSpace: "nowrap" }}
              >
                <Icon name="x" size={14} /> Сбросить фильтры
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Счётчик и сетка */}
      <section style={{ padding: "24px 0 48px" }}>
        <div className="container">
          {/* Счётчик результатов */}
          {tours !== null && (
            <p
              className="muted"
              style={{ marginBottom: 20, fontSize: "0.9rem" }}
            >
              Найдено{" "}
              <strong style={{ color: "var(--text)" }}>
                {count}
              </strong>{" "}
              {plural(count, "путёвка", "путёвки", "путёвок")}
            </p>
          )}

          {tours === null ? (
            <Loader label="Загружаем путёвки…" />
          ) : tours.length === 0 ? (
            <EmptyState
              icon="🔎"
              title="Ничего не найдено"
              description="Попробуйте изменить фильтры или сбросить их."
              action={
                <button className="btn btn--outline" onClick={reset} type="button">
                  Сбросить фильтры
                </button>
              }
            />
          ) : (
            <div className="grid grid--tours">
              {tours.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
