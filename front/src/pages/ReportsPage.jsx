// Страница отчётов (/employee/reports) — 6 блоков по ТЗ 4.2.8
import { useState, useEffect } from "react";
import { reportsApi } from "../api/reportsApi";
import { useToast } from "../context/ToastContext";
import Icon from "../components/Icon";
import { Loader, Field } from "../components/ui";
import { formatPrice, formatDate, todayISO } from "../utils/format";

// ── Вспомогательные компоненты ──────────────────────────────────

function ReportCard({ icon, tone, title, children }) {
  return (
    <div className="report-card">
      <div className="report-card__head">
        <div className={`stat-card__icon ${tone}`}>
          <Icon name={icon} size={20} />
        </div>
        <span className="report-card__title">{title}</span>
      </div>
      {children}
    </div>
  );
}

function TableWrap({ children }) {
  return (
    <div className="table-wrap mt-16">
      <div className="table-scroll">{children}</div>
    </div>
  );
}

// ── Отчёт 1: Клиенты по городу ──────────────────────────────────

function ClientsByCityReport() {
  const toast = useToast();
  const [city, setCity] = useState("");
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handle() {
    if (!city.trim()) { toast.info("Введите название города"); return; }
    setLoading(true);
    try {
      const data = await reportsApi.clientsByCity(city.trim());
      setRows(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ReportCard icon="location" tone="tone-blue" title="Клиенты по городу">
      <div className="row wrap" style={{ gap: 10, alignItems: "flex-end" }}>
        <Field label="Город" style={{ flex: 1, minWidth: 160 }}>
          <input
            className="input"
            placeholder="Например: Москва"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handle()}
          />
        </Field>
        <button className="btn btn--primary btn--sm" onClick={handle} disabled={loading}>
          {loading ? "…" : "Показать"}
        </button>
      </div>

      {loading && <Loader label="Загрузка клиентов…" />}

      {!loading && rows !== null && (
        rows.length === 0 ? (
          <p className="muted mt-16">Клиенты с желаемым городом «{city}» не найдены.</p>
        ) : (
          <TableWrap>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ФИО</th>
                  <th>Телефон</th>
                  <th>Жел. дата начала</th>
                  <th className="num">Макс. цена</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td>{c.full_name}</td>
                    <td>{c.phone || "—"}</td>
                    <td>{formatDate(c.desired_start_date)}</td>
                    <td className="num">{formatPrice(c.desired_max_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )
      )}
    </ReportCard>
  );
}

// ── Отчёт 2: Путёвки по дате начала ─────────────────────────────

function ToursByStartDateReport() {
  const toast = useToast();
  const [date, setDate] = useState("");
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handle() {
    if (!date) { toast.info("Выберите дату"); return; }
    setLoading(true);
    try {
      const data = await reportsApi.toursByStartDate(date);
      setRows(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ReportCard icon="calendar" tone="tone-cyan" title="Путёвки по дате начала">
      <div className="row wrap" style={{ gap: 10, alignItems: "flex-end" }}>
        <Field label="Дата начала" style={{ flex: 1, minWidth: 160 }}>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <button className="btn btn--primary btn--sm" onClick={handle} disabled={loading}>
          {loading ? "…" : "Показать"}
        </button>
      </div>

      {loading && <Loader label="Загрузка путёвок…" />}

      {!loading && rows !== null && (
        rows.length === 0 ? (
          <p className="muted mt-16">Путёвок с датой начала {formatDate(date)} не найдено.</p>
        ) : (
          <TableWrap>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Город</th>
                  <th>Дата начала</th>
                  <th>Дата окончания</th>
                  <th className="num">Цена</th>
                  <th className="num">В наличии</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>{t.city}</td>
                    <td>{formatDate(t.start_date)}</td>
                    <td>{formatDate(t.end_date)}</td>
                    <td className="num price">{formatPrice(t.price)}</td>
                    <td className="num">{t.available_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )
      )}
    </ReportCard>
  );
}

// ── Отчёт 3: Горящие путёвки ─────────────────────────────────────

function HotToursReport() {
  const toast = useToast();
  const [date, setDate] = useState(todayISO());
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);

  async function load(d) {
    setLoading(true);
    try {
      const data = await reportsApi.hotTours(d);
      setRows(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(todayISO()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function handle() {
    if (!date) { toast.info("Выберите дату"); return; }
    load(date);
  }

  return (
    <ReportCard icon="fire" tone="tone-orange" title="Горящие путёвки">
      <div className="row wrap" style={{ gap: 10, alignItems: "flex-end" }}>
        <Field label="Текущая дата" hint="По умолчанию — сегодня" style={{ flex: 1, minWidth: 160 }}>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <button className="btn btn--primary btn--sm" onClick={handle} disabled={loading}>
          {loading ? "…" : "Показать"}
        </button>
      </div>

      {loading && <Loader label="Загрузка горящих…" />}

      {!loading && rows !== null && (
        rows.length === 0 ? (
          <p className="muted mt-16">Горящих путёвок на указанную дату нет.</p>
        ) : (
          <TableWrap>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Город</th>
                  <th>Дата начала</th>
                  <th className="num">Цена</th>
                  <th className="num">В наличии</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span className="badge badge--hot" style={{ flexShrink: 0 }}>
                          <Icon name="fire" size={11} /> горящий
                        </span>
                        {t.title}
                      </span>
                    </td>
                    <td>{t.city}</td>
                    <td>{formatDate(t.start_date)}</td>
                    <td className="num price">{formatPrice(t.price)}</td>
                    <td className="num">{t.available_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )
      )}
    </ReportCard>
  );
}

// ── Отчёт 4: Потери из-за скидок ────────────────────────────────

function DiscountLossesReport() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.discountLosses()
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ReportCard icon="money" tone="tone-purple" title="Потери из-за скидок">
      {loading && <Loader label="Считаем потери…" />}

      {!loading && data && (
        <>
          <div style={{ marginBottom: 16 }}>
            <div className="kpi kpi--danger">{formatPrice(data.total_loss)}</div>
            <p className="muted" style={{ margin: "4px 0 0", fontSize: "0.88rem" }}>общие потери от скидок</p>
          </div>

          {data.items.length === 0 ? (
            <p className="muted">Скидок ещё не применялось.</p>
          ) : (
            <TableWrap>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Клиент</th>
                    <th>Путёвка</th>
                    <th className="num">Скидка %</th>
                    <th className="num">Сумма скидки</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.sale_id}>
                      <td>{item.client_name || "—"}</td>
                      <td>{item.tour_title || "—"}</td>
                      <td className="num">
                        <span className="badge badge--warn">
                          {item.discount != null ? `${item.discount}%` : "—"}
                        </span>
                      </td>
                      <td className="num price" style={{ color: "var(--danger)" }}>
                        −{formatPrice(item.discount_amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          )}
        </>
      )}
    </ReportCard>
  );
}

// ── Отчёт 5: Самая дорогая путёвка ──────────────────────────────

function MostExpensiveReport() {
  const toast = useToast();
  const [date, setDate] = useState(todayISO());
  const [tour, setTour] = useState(undefined); // undefined = не загружали, null = 404
  const [loading, setLoading] = useState(false);

  async function handle() {
    setLoading(true);
    setTour(undefined);
    try {
      const data = await reportsApi.mostExpensive(date || undefined);
      setTour(data);
    } catch (err) {
      if (err.status === 404) {
        setTour(null);
      } else {
        toast.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <ReportCard icon="trophy" tone="tone-green" title="Самая дорогая путёвка">
      <div className="row wrap" style={{ gap: 10, alignItems: "flex-end" }}>
        <Field label="Дата" hint="Фильтр по актуальным путёвкам" style={{ flex: 1, minWidth: 160 }}>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <button className="btn btn--primary btn--sm" onClick={handle} disabled={loading}>
          {loading ? "…" : "Найти"}
        </button>
      </div>

      {loading && <Loader label="Ищем самую дорогую…" />}

      {!loading && tour === null && (
        <p className="muted mt-16">Нет доступных путёвок на указанную дату.</p>
      )}

      {!loading && tour && (
        <div className="card mt-16">
          <div className="card__body">
            <div className="row row--between wrap">
              <div>
                <h4 style={{ fontSize: "1.15rem", marginBottom: 4 }}>{tour.title}</h4>
                <span className="muted" style={{ fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 6 }}>
                  <Icon name="location" size={14} /> {tour.city}
                </span>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="kpi">{formatPrice(tour.price)}</div>
                <span className="muted" style={{ fontSize: "0.8rem" }}>цена путёвки</span>
              </div>
            </div>

            <div className="spec-list mt-16">
              <div className="spec-list__row">
                <span>Дата начала</span>
                <span>{formatDate(tour.start_date)}</span>
              </div>
              <div className="spec-list__row">
                <span>Дата окончания</span>
                <span>{formatDate(tour.end_date)}</span>
              </div>
              {tour.services && (
                <div className="spec-list__row">
                  <span>Услуги</span>
                  <span style={{ maxWidth: 260, textAlign: "right" }}>{tour.services}</span>
                </div>
              )}
              <div className="spec-list__row">
                <span>В наличии</span>
                <span>{tour.available_count} мест</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ReportCard>
  );
}

// ── Отчёт 6: Самые популярные путёвки ───────────────────────────

function MostPopularReport() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.mostPopular(10)
      .then(setRows)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const maxSales = rows && rows.length > 0 ? Math.max(...rows.map((r) => r.sales_count)) : 1;

  return (
    <ReportCard icon="star" tone="tone-blue" title="Самые популярные путёвки">
      {loading && <Loader label="Загрузка рейтинга…" />}

      {!loading && rows !== null && rows.length === 0 && (
        <p className="muted">Продаж пока не было.</p>
      )}

      {!loading && rows && rows.length > 0 && (
        <>
          {/* Бар-чарт */}
          <div style={{ marginBottom: 20 }}>
            {rows.map((r) => (
              <div className="bar-row" key={r.tour_id}>
                <span className="bar-row__label" title={r.title}>{r.title}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.round((r.sales_count / maxSales) * 100)}%` }}
                  />
                </div>
                <span className="bar-row__val">{r.sales_count}</span>
              </div>
            ))}
          </div>

          {/* Мини-таблица */}
          <TableWrap>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Путёвка</th>
                  <th>Город</th>
                  <th className="num">Кол-во продаж</th>
                  <th className="num">Выручка</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.tour_id}>
                    <td className="id-cell">{i + 1}</td>
                    <td>{r.title}</td>
                    <td>{r.city}</td>
                    <td className="num">{r.sales_count}</td>
                    <td className="num price">{formatPrice(r.total_revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </>
      )}
    </ReportCard>
  );
}

// ── Основная страница ────────────────────────────────────────────

export default function ReportsPage() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Отчёты</h1>
          <p className="page-subtitle">Аналитика и статистика по турам, клиентам и продажам</p>
        </div>
      </div>

      <div className="stack" style={{ gap: 22 }}>
        {/* Строка 1 */}
        <div className="grid grid--2" style={{ gap: 22 }}>
          <ClientsByCityReport />
          <ToursByStartDateReport />
        </div>

        {/* Строка 2 */}
        <div className="grid grid--2" style={{ gap: 22 }}>
          <HotToursReport />
          <DiscountLossesReport />
        </div>

        {/* Строка 3 */}
        <div className="grid grid--2" style={{ gap: 22 }}>
          <MostExpensiveReport />
          <MostPopularReport />
        </div>
      </div>
    </>
  );
}
