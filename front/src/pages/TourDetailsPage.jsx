// Публичная страница подробностей путёвки (/tours/:id)
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toursApi } from "../api/toursApi";
import Icon from "../components/Icon";
import { Loader } from "../components/ui";
import {
  formatPrice,
  formatDate,
  plural,
  onImgError,
  FALLBACK_IMG,
} from "../utils/format";

export default function TourDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setLoadError(false);
    toursApi
      .get(id)
      .then((data) => setTour(data))
      .catch((err) => {
        if (err?.status === 404) setNotFound(true);
        else setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader />;

  // Сбой загрузки (сервер недоступен / 500) — это НЕ «тур не найден».
  if (loadError) {
    return (
      <div className="container" style={{ paddingTop: 56, paddingBottom: 80 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            textAlign: "center",
            padding: "72px 24px",
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-lg)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "var(--surface-2)",
              display: "grid",
              placeItems: "center",
              color: "var(--muted)",
            }}
          >
            <Icon name="x" size={32} />
          </div>
          <h2 style={{ fontSize: "1.55rem", fontWeight: 800 }}>Не удалось загрузить тур</h2>
          <p className="muted" style={{ maxWidth: 380, margin: 0 }}>
            Сервис временно недоступен. Проверьте соединение и попробуйте ещё раз.
          </p>
          <div className="row" style={{ gap: 12, marginTop: 8 }}>
            <button className="btn btn--primary" onClick={() => window.location.reload()}>
              <Icon name="arrowRight" size={16} />
              Повторить
            </button>
            <Link to="/tours" className="btn btn--outline">
              <Icon name="arrowLeft" size={16} />
              В каталог
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !tour) {
    return (
      <div className="container" style={{ paddingTop: 56, paddingBottom: 80 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            textAlign: "center",
            padding: "72px 24px",
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-lg)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "var(--surface-2)",
              display: "grid",
              placeItems: "center",
              color: "var(--muted)",
            }}
          >
            <Icon name="ticket" size={32} />
          </div>
          <h2 style={{ fontSize: "1.55rem", fontWeight: 800 }}>Путёвка не найдена</h2>
          <p className="muted" style={{ maxWidth: 380, margin: 0 }}>
            Возможно, она была удалена или адрес указан неверно. Вернитесь в каталог и выберите тур.
          </p>
          <Link to="/tours" className="btn btn--primary" style={{ marginTop: 8 }}>
            <Icon name="arrowLeft" size={16} />
            Вернуться в каталог
          </Link>
        </div>
      </div>
    );
  }

  // Разбиваем услуги по запятой и фильтруем пустые
  const serviceChips = tour.services
    ? tour.services
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const durationLabel =
    tour.duration_days != null
      ? `${tour.duration_days} ${plural(tour.duration_days, "день", "дня", "дней")}`
      : "—";

  const soldOut = Number(tour.available_count) === 0;

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
      {/* Кнопка назад */}
      <Link
        to="/tours"
        className="btn btn--ghost btn--sm"
        style={{ marginBottom: 24, display: "inline-flex" }}
      >
        <Icon name="arrowLeft" size={16} />
        Назад к каталогу
      </Link>

      {/* ── Hero ── */}
      <div className="detail-hero">
        <img
          src={tour.image_url || FALLBACK_IMG}
          alt={tour.title}
          onError={onImgError}
        />
        <div className="detail-hero__overlay">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
            {/* Бейджи */}
            <div className="row wrap" style={{ gap: 8 }}>
              <span className="badge" style={{ color: "#fff", background: "rgba(255,255,255,0.18)", backdropFilter: "blur(6px)", border: "1px solid rgba(255,255,255,0.28)" }}>
                <Icon name="location" size={13} />
                {tour.city || "—"}
              </span>
              {tour.tour_type && (
                <span className="badge badge--type" style={{ backdropFilter: "blur(6px)", background: "rgba(37,99,235,0.72)", color: "#fff" }}>
                  {tour.tour_type}
                </span>
              )}
              {tour.is_hot && (
                <span className="badge badge--hot" style={{ backdropFilter: "blur(6px)", background: "rgba(249,115,22,0.85)", color: "#fff" }}>
                  <Icon name="fire" size={13} />
                  Горящий
                </span>
              )}
            </div>
            {/* Заголовок */}
            <h1
              style={{
                color: "#fff",
                fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                fontWeight: 800,
                margin: 0,
                lineHeight: 1.15,
                textShadow: "0 2px 12px rgba(0,0,0,0.35)",
                maxWidth: 720,
              }}
            >
              {tour.title}
            </h1>
          </div>
        </div>
      </div>

      {/* ── Detail Grid ── */}
      <div className="detail-grid">
        {/* ЛЕВО — описание + услуги + спецификации */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Описание */}
          <div className="card">
            <div className="card__body">
              <h2
                style={{
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: "var(--ink)",
                }}
              >
                <Icon name="eye" size={18} style={{ color: "var(--brand)" }} />
                Об этом туре
              </h2>
              <p
                style={{
                  margin: 0,
                  color: "var(--ink-2)",
                  lineHeight: 1.7,
                  fontSize: "0.97rem",
                }}
              >
                {tour.description || "Описание не указано."}
              </p>

              {/* Услуги */}
              {serviceChips.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <p
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "var(--muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 12,
                    }}
                  >
                    Включено в тур
                  </p>
                  <div className="row wrap" style={{ gap: 8 }}>
                    {serviceChips.map((service, i) => (
                      <span key={i} className="chip">
                        <Icon name="check" size={14} style={{ color: "var(--success)" }} />
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Характеристики */}
          <div className="card">
            <div className="card__body">
              <h2
                style={{
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: "var(--ink)",
                }}
              >
                <Icon name="tag" size={18} style={{ color: "var(--brand)" }} />
                Детали путёвки
              </h2>
              <div className="spec-list" style={{ marginTop: 8 }}>
                <div className="spec-list__row">
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="location" size={15} style={{ color: "var(--muted)" }} />
                      Город
                    </span>
                  </span>
                  <span>{tour.city || "—"}</span>
                </div>
                <div className="spec-list__row">
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="calendar" size={15} style={{ color: "var(--muted)" }} />
                      Дата начала
                    </span>
                  </span>
                  <span>{formatDate(tour.start_date)}</span>
                </div>
                <div className="spec-list__row">
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="calendar" size={15} style={{ color: "var(--muted)" }} />
                      Дата окончания
                    </span>
                  </span>
                  <span>{formatDate(tour.end_date)}</span>
                </div>
                <div className="spec-list__row">
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="clock" size={15} style={{ color: "var(--muted)" }} />
                      Длительность
                    </span>
                  </span>
                  <span>{durationLabel}</span>
                </div>
                <div className="spec-list__row">
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="tag" size={15} style={{ color: "var(--muted)" }} />
                      Тип путёвки
                    </span>
                  </span>
                  <span>
                    {tour.tour_type ? (
                      <span className="badge badge--type" style={{ fontSize: "0.8rem" }}>
                        {tour.tour_type}
                      </span>
                    ) : (
                      "—"
                    )}
                  </span>
                </div>
                <div className="spec-list__row">
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="check" size={15} style={{ color: "var(--muted)" }} />
                      Услуги
                    </span>
                  </span>
                  <span style={{ maxWidth: 260, textAlign: "right" }}>
                    {tour.services || "—"}
                  </span>
                </div>
                <div className="spec-list__row" style={{ borderBottom: "none" }}>
                  <span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name="users" size={15} style={{ color: "var(--muted)" }} />
                      Количество в наличии
                    </span>
                  </span>
                  <span>
                    {soldOut ? (
                      <span className="badge badge--danger">Нет в наличии</span>
                    ) : (
                      <span style={{ color: "var(--success)", fontWeight: 700 }}>
                        {tour.available_count} {plural(tour.available_count, "место", "места", "мест")}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ПРАВО — карточка бронирования */}
        <div>
          <div className="card booking-card">
            <div className="card__body" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Цена */}
              <div>
                <p
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    color: "var(--muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    margin: "0 0 6px",
                  }}
                >
                  Стоимость
                </p>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span
                    className="price"
                    style={{
                      fontSize: "2.2rem",
                      fontWeight: 800,
                      color: "var(--ink)",
                      lineHeight: 1,
                    }}
                  >
                    {formatPrice(tour.price)}
                  </span>
                  <span className="muted" style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                    / чел.
                  </span>
                </div>
              </div>

              {/* Разделитель */}
              <div style={{ borderTop: "1px solid var(--line-2)" }} />

              {/* Наличие */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "0.92rem", color: "var(--muted)" }}>Наличие мест</span>
                {soldOut ? (
                  <span className="badge badge--danger">Нет в наличии</span>
                ) : (
                  <span className="badge badge--success">
                    <Icon name="check" size={12} />
                    {tour.available_count} {plural(tour.available_count, "место", "места", "мест")}
                  </span>
                )}
              </div>

              {/* Даты */}
              <div
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--line-2)",
                  borderRadius: "var(--radius-sm)",
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                  <span className="muted">Начало</span>
                  <span style={{ fontWeight: 600 }}>{formatDate(tour.start_date)}</span>
                </div>
                <div
                  style={{
                    borderTop: "1px solid var(--line)",
                    paddingTop: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.88rem",
                  }}
                >
                  <span className="muted">Окончание</span>
                  <span style={{ fontWeight: 600 }}>{formatDate(tour.end_date)}</span>
                </div>
                {tour.duration_days != null && (
                  <div
                    style={{
                      borderTop: "1px solid var(--line)",
                      paddingTop: 10,
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.88rem",
                    }}
                  >
                    <span className="muted">Длительность</span>
                    <span style={{ fontWeight: 600 }}>{durationLabel}</span>
                  </div>
                )}
              </div>

              {/* CTA кнопка */}
              <button
                className="btn btn--cta btn--block btn--lg"
                onClick={() => navigate(`/request?tour=${id}`)}
                style={{ gap: 10 }}
              >
                <Icon name="send" size={18} />
                Оставить заявку
              </button>

              {/* Заметка */}
              <p
                style={{
                  margin: 0,
                  fontSize: "0.8rem",
                  color: "var(--muted)",
                  textAlign: "center",
                  lineHeight: 1.55,
                }}
              >
                Бесплатная консультация по туру — наш менеджер свяжется с вами в течение часа.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
