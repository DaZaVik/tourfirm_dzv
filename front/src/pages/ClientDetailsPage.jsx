import { useState, useEffect, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { clientsApi } from "../api/clientsApi";
import { toursApi } from "../api/toursApi";
import { salesApi } from "../api/salesApi";
import { useToast } from "../context/ToastContext";
import Icon from "../components/Icon";
import { Loader, Modal, ConfirmDialog } from "../components/ui";
import ClientForm from "../components/forms/ClientForm";
import SaleForm from "../components/forms/SaleForm";
import { formatPrice, formatDate, initials } from "../utils/format";

// ─── вспомогательный компонент заголовка карточки ─────────────────────────
function CardSection({ icon, tone, title, children }) {
  return (
    <div className="card">
      <div className="card__body">
        <div className="row" style={{ marginBottom: 16, gap: 10 }}>
          <div
            className={`stat-card__icon ${tone}`}
            style={{ width: 36, height: 36, borderRadius: 10, fontSize: "1rem" }}
          >
            <Icon name={icon} size={16} />
          </div>
          <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: 0 }}>{title}</h3>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── строка спецификации ───────────────────────────────────────────────────
function SpecRow({ label, children }) {
  return (
    <div className="spec-list__row" style={{ padding: "10px 0" }}>
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}

export default function ClientDetailsPage() {
  const { id } = useParams();
  const toast = useToast();

  const [data, setData] = useState(null);       // ClientDetail | null (загрузка) | false (ошибка)
  const [loadErr, setLoadErr] = useState(null);

  // модальные флаги
  const [editOpen, setEditOpen] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);
  const [unlinkOpen, setUnlinkOpen] = useState(false);

  // состояния отправки
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [saleSubmitting, setSaleSubmitting] = useState(false);
  const [unlinkLoading, setUnlinkLoading] = useState(false);
  const [assigningId, setAssigningId] = useState(null);

  // туры для SaleForm
  const [availableTours, setAvailableTours] = useState([]);

  // ── загрузка данных клиента ────────────────────────────────────────────
  const loadClient = useCallback(async () => {
    setLoadErr(null);
    try {
      const result = await clientsApi.get(id);
      setData(result);
    } catch (err) {
      setLoadErr(err.message || "Не удалось загрузить клиента");
      setData(false);
    }
  }, [id]);

  useEffect(() => {
    setData(null);
    loadClient();
  }, [loadClient]);

  // ── загрузка туров для формы продажи ──────────────────────────────────
  useEffect(() => {
    toursApi.list({ available_only: true })
      .then(setAvailableTours)
      .catch(() => setAvailableTours([]));
  }, []);

  // ── редактирование клиента ─────────────────────────────────────────────
  async function handleEdit(formData) {
    setEditSubmitting(true);
    try {
      await clientsApi.update(id, formData);
      toast.success("Данные клиента обновлены");
      setEditOpen(false);
      await loadClient();
    } catch (err) {
      toast.error(err.message || "Ошибка при сохранении");
    } finally {
      setEditSubmitting(false);
    }
  }

  // ── оформление продажи ─────────────────────────────────────────────────
  async function handleSale(formData) {
    setSaleSubmitting(true);
    try {
      await salesApi.create(formData);
      toast.success("Продажа оформлена");
      setSaleOpen(false);
      await loadClient();
    } catch (err) {
      toast.error(err.message || "Ошибка при оформлении");
    } finally {
      setSaleSubmitting(false);
    }
  }

  // ── отвязка путёвки ────────────────────────────────────────────────────
  async function handleUnlink() {
    setUnlinkLoading(true);
    try {
      await clientsApi.removeTour(id);
      toast.success("Путёвка отвязана");
      setUnlinkOpen(false);
      await loadClient();
    } catch (err) {
      toast.error(err.message || "Ошибка при отвязке");
    } finally {
      setUnlinkLoading(false);
    }
  }

  // ── привязка рекомендованной путёвки ──────────────────────────────────
  async function handleAssign(tourId) {
    setAssigningId(tourId);
    try {
      await clientsApi.assignTour(id, tourId);
      toast.success("Путёвка привязана к клиенту");
      await loadClient();
    } catch (err) {
      toast.error(err.message || "Ошибка при привязке");
    } finally {
      setAssigningId(null);
    }
  }

  // ── состояния отображения ──────────────────────────────────────────────
  if (data === null) return <Loader />;

  if (data === false) {
    return (
      <div>
        <Link
          to="/employee/clients"
          className="btn btn--ghost btn--sm"
          style={{ marginBottom: 20, display: "inline-flex" }}
        >
          <Icon name="arrowLeft" size={16} />
          К списку клиентов
        </Link>
        <div
          className="card"
          style={{ padding: "48px 32px", textAlign: "center" }}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>😕</div>
          <h3 style={{ marginBottom: 8 }}>Клиент не найден</h3>
          <p className="muted" style={{ margin: "0 0 20px" }}>
            {loadErr || "Запись с таким ID не существует или была удалена."}
          </p>
          <Link to="/employee/clients" className="btn btn--primary btn--sm">
            <Icon name="users" size={15} />
            К списку клиентов
          </Link>
        </div>
      </div>
    );
  }

  const client = data;
  // Исключаем из рекомендаций уже выбранную клиентом путёвку.
  const recommendedTours = (data.recommended_tours || []).filter(
    (t) => t.id !== data.selected_tour?.id
  );
  const sales = data.sales || [];

  return (
    <>
      {/* ── навигация назад ─────────────────────────────────────────────── */}
      <Link
        to="/employee/clients"
        className="btn btn--ghost btn--sm"
        style={{ marginBottom: 16, display: "inline-flex" }}
      >
        <Icon name="arrowLeft" size={15} />
        К списку клиентов
      </Link>

      {/* ── заголовок страницы ──────────────────────────────────────────── */}
      <div className="page-head">
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: "var(--gradient)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "1.15rem",
              flexShrink: 0,
            }}
          >
            {initials(client.full_name)}
          </div>
          <div>
            <h1 className="page-title">{client.full_name}</h1>
            <p className="page-subtitle">
              Клиент #{client.id}
              {client.discount > 0 && (
                <span
                  className="badge badge--success"
                  style={{ marginLeft: 10, verticalAlign: "middle" }}
                >
                  Скидка {client.discount}%
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <button
            className="btn btn--outline btn--sm"
            onClick={() => setEditOpen(true)}
          >
            <Icon name="edit" size={15} />
            Редактировать
          </button>
          <button
            className="btn btn--primary btn--sm"
            onClick={() => setSaleOpen(true)}
          >
            <Icon name="ticket" size={15} />
            Оформить продажу
          </button>
        </div>
      </div>

      {/* ── основная сетка ──────────────────────────────────────────────── */}
      <div className="grid grid--2" style={{ marginBottom: 24 }}>

        {/* Основные данные */}
        <CardSection icon="users" tone="tone-blue" title="Основные данные">
          <div className="spec-list">
            <SpecRow label="Телефон">
              <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                <Icon name="phone" size={14} style={{ color: "var(--muted)" }} />
                {client.phone || "—"}
              </span>
            </SpecRow>
            <SpecRow label="Паспорт">
              <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                <Icon name="card" size={14} style={{ color: "var(--muted)" }} />
                {client.passport_number || "—"}
              </span>
            </SpecRow>
            <SpecRow label="Скидка">
              {client.discount > 0 ? (
                <span style={{ color: "var(--success)", fontWeight: 700 }}>
                  {client.discount}%
                </span>
              ) : (
                <span className="muted">Нет</span>
              )}
            </SpecRow>
            <SpecRow label="Дата регистрации">
              <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                <Icon name="calendar" size={14} style={{ color: "var(--muted)" }} />
                {formatDate(client.created_at)}
              </span>
            </SpecRow>
          </div>
        </CardSection>

        {/* Пожелания */}
        <CardSection icon="star" tone="tone-purple" title="Пожелания">
          <div className="spec-list">
            <SpecRow label="Желаемый город">
              <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                <Icon name="location" size={14} style={{ color: "var(--muted)" }} />
                {client.desired_city || <span className="muted">Не указан</span>}
              </span>
            </SpecRow>
            <SpecRow label="Дата начала">
              {client.desired_start_date
                ? formatDate(client.desired_start_date)
                : <span className="muted">Не указана</span>}
            </SpecRow>
            <SpecRow label="Дата окончания">
              {client.desired_end_date
                ? formatDate(client.desired_end_date)
                : <span className="muted">Не указана</span>}
            </SpecRow>
            <SpecRow label="Макс. цена">
              {client.desired_max_price
                ? <span style={{ fontWeight: 700 }}>{formatPrice(client.desired_max_price)}</span>
                : <span className="muted">Не указана</span>}
            </SpecRow>
            <SpecRow label="Комментарий">
              {client.comment
                ? <span style={{ maxWidth: 260, textAlign: "right" }}>{client.comment}</span>
                : <span className="muted">—</span>}
            </SpecRow>
          </div>
        </CardSection>

      </div>

      {/* ── вторая строка ───────────────────────────────────────────────── */}
      <div className="grid grid--2" style={{ marginBottom: 24 }}>

        {/* Выбранная путёвка */}
        <CardSection icon="ticket" tone="tone-orange" title="Выбранная путёвка">
          {client.selected_tour ? (
            <div>
              <div
                className="card"
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--line)",
                  marginBottom: 14,
                }}
              >
                <div className="card__body" style={{ padding: 16 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "1rem",
                      marginBottom: 6,
                    }}
                  >
                    {client.selected_tour.title}
                  </div>
                  <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
                    <span className="chip">
                      <Icon name="location" size={13} />
                      {client.selected_tour.city}
                    </span>
                    <span
                      style={{
                        fontWeight: 800,
                        color: "var(--brand)",
                        fontSize: "1.05rem",
                      }}
                    >
                      {formatPrice(client.selected_tour.price)}
                    </span>
                  </div>
                  <div
                    className="row muted"
                    style={{ gap: 8, marginTop: 8, fontSize: "0.85rem" }}
                  >
                    <Icon name="calendar" size={13} />
                    {formatDate(client.selected_tour.start_date)} —{" "}
                    {formatDate(client.selected_tour.end_date)}
                  </div>
                </div>
              </div>
              <button
                className="btn btn--danger btn--sm"
                onClick={() => setUnlinkOpen(true)}
              >
                <Icon name="unlink" size={14} />
                Отвязать
              </button>
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                padding: "24px 0",
                color: "var(--muted)",
              }}
            >
              <Icon
                name="ticket"
                size={32}
                style={{ margin: "0 auto 10px", opacity: 0.35, display: "block" }}
              />
              <p style={{ margin: 0, fontSize: "0.9rem" }}>Путёвка не выбрана</p>
            </div>
          )}
        </CardSection>

        {/* Рекомендованные путёвки */}
        <CardSection icon="star" tone="tone-cyan" title="Рекомендованные путёвки">
          {recommendedTours.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "24px 0",
                color: "var(--muted)",
              }}
            >
              <Icon
                name="search"
                size={32}
                style={{ margin: "0 auto 10px", opacity: 0.35, display: "block" }}
              />
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                Нет подходящих путёвок
              </p>
            </div>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              {recommendedTours.map((tour) => (
                <div
                  key={tour.id}
                  className="row row--between"
                  style={{
                    padding: "10px 14px",
                    background: "var(--surface-2)",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--line)",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {tour.title}
                    </div>
                    <div
                      className="row muted"
                      style={{ gap: 6, fontSize: "0.8rem", marginTop: 3 }}
                    >
                      <Icon name="location" size={12} />
                      {tour.city}
                      <span style={{ marginLeft: 4, fontWeight: 700, color: "var(--brand)" }}>
                        {formatPrice(tour.price)}
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn--outline btn--sm"
                    disabled={assigningId === tour.id}
                    onClick={() => handleAssign(tour.id)}
                    title="Привязать путёвку к клиенту"
                  >
                    <Icon name="link" size={13} />
                    {assigningId === tour.id ? "…" : "Привязать"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardSection>

      </div>

      {/* ── история продаж ──────────────────────────────────────────────── */}
      <CardSection icon="money" tone="tone-green" title="История продаж">
        {sales.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "28px 0",
              color: "var(--muted)",
            }}
          >
            <Icon
              name="chart"
              size={32}
              style={{ margin: "0 auto 10px", opacity: 0.35, display: "block" }}
            />
            <p style={{ margin: 0, fontSize: "0.9rem" }}>Продаж пока нет</p>
          </div>
        ) : (
          <div className="table-wrap" style={{ border: "none", boxShadow: "none" }}>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Путёвка</th>
                    <th className="num">Кол-во</th>
                    <th>Дата</th>
                    <th>Сотрудник</th>
                    <th className="num">Итого</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{sale.tour_title}</span>
                      </td>
                      <td className="num">{sale.quantity}</td>
                      <td>
                        <span className="row" style={{ gap: 6 }}>
                          <Icon
                            name="calendar"
                            size={13}
                            style={{ color: "var(--muted)", flexShrink: 0 }}
                          />
                          {formatDate(sale.sale_date)}
                        </span>
                      </td>
                      <td className="muted" style={{ fontSize: "0.88rem" }}>
                        {sale.employee_name}
                      </td>
                      <td className="num">
                        <span style={{ fontWeight: 700, color: "var(--success)" }}>
                          {formatPrice(sale.total_price)}
                        </span>
                        {sale.discount_amount > 0 && (
                          <div
                            style={{
                              fontSize: "0.76rem",
                              color: "var(--muted)",
                              marginTop: 2,
                            }}
                          >
                            скидка −{formatPrice(sale.discount_amount)}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardSection>

      {/* ── Модал редактирования ────────────────────────────────────────── */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Редактировать клиента"
        wide
      >
        <ClientForm
          initial={client}
          onSubmit={handleEdit}
          onCancel={() => setEditOpen(false)}
          submitting={editSubmitting}
        />
      </Modal>

      {/* ── Модал продажи ───────────────────────────────────────────────── */}
      <Modal
        open={saleOpen}
        onClose={() => setSaleOpen(false)}
        title="Оформить продажу"
        wide
      >
        <SaleForm
          tours={availableTours}
          clients={null}
          fixedClient={client}
          onSubmit={handleSale}
          onCancel={() => setSaleOpen(false)}
          submitting={saleSubmitting}
        />
      </Modal>

      {/* ── Подтверждение отвязки ───────────────────────────────────────── */}
      <ConfirmDialog
        open={unlinkOpen}
        onClose={() => setUnlinkOpen(false)}
        onConfirm={handleUnlink}
        title="Отвязать путёвку"
        message={`Вы уверены, что хотите отвязать путёвку «${client.selected_tour?.title}» от клиента ${client.full_name}?`}
        confirmText="Отвязать"
        danger
        loading={unlinkLoading}
      />
    </>
  );
}
