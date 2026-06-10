import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { reportsApi } from "../api/reportsApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Icon from "../components/Icon";
import { Loader, StatCard } from "../components/ui";
import { formatPrice, formatDate, onImgError } from "../utils/format";

export default function EmployeeDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    reportsApi
      .dashboard()
      .then(setStats)
      .catch((err) => toast.error(err.message || "Не удалось загрузить данные панели"));
  }, [toast]);

  if (!stats) return <Loader label="Загрузка панели…" />;

  const { clients_count, tours_count, sales_count, hot_tours_count, total_revenue, most_popular_tour, most_expensive_tour } = stats;

  return (
    <>
      {/* Заголовок */}
      <div className="page-head">
        <div>
          <h1 className="page-title">Рабочая панель</h1>
          <p className="page-subtitle">
            Добро пожаловать, {user?.full_name || "сотрудник"} — здесь сводка по системе
          </p>
        </div>
      </div>

      {/* Основные метрики — 4 карточки */}
      <div className="grid grid--4">
        <StatCard
          icon={<Icon name="users" size={22} />}
          value={clients_count}
          label="Клиентов"
          tone="tone-blue"
        />
        <StatCard
          icon={<Icon name="ticket" size={22} />}
          value={tours_count}
          label="Путёвок"
          tone="tone-cyan"
        />
        <StatCard
          icon={<Icon name="money" size={22} />}
          value={sales_count}
          label="Продаж"
          tone="tone-green"
        />
        <StatCard
          icon={<Icon name="fire" size={22} />}
          value={hot_tours_count}
          label="Горящих путёвок"
          tone="tone-orange"
        />
      </div>

      {/* Выручка — отдельная строка */}
      <div className="mt-16">
        <div className="grid grid--2">
          <StatCard
            icon={<Icon name="trophy" size={22} />}
            value={formatPrice(total_revenue)}
            label="Общая выручка"
            tone="tone-purple"
          />
          <div
            className="stat-card"
            style={{
              background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 55%, #06b6d4 100%)",
              border: "none",
              color: "#fff",
            }}
          >
            <div
              className="stat-card__icon"
              style={{ background: "rgba(255,255,255,0.18)", color: "#fff" }}
            >
              <Icon name="chart" size={22} />
            </div>
            <div>
              <div
                className="stat-card__value"
                style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 700 }}
              >
                Система работает
              </div>
              <div style={{ color: "rgba(255,255,255,0.82)", fontSize: "0.88rem", marginTop: 4 }}>
                Все данные актуальны
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Популярная и дорогая путёвки */}
      <div className="grid grid--2 mt-24">
        {/* Самая популярная */}
        <div className="card">
          <div className="card__body">
            <div className="row" style={{ marginBottom: 14 }}>
              <div className="stat-card__icon tone-blue" style={{ width: 40, height: 40, borderRadius: 10, fontSize: "1.1rem" }}>
                <Icon name="star" size={18} />
              </div>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.05rem" }}>
                Самая популярная путёвка
              </span>
            </div>

            {most_popular_tour ? (
              <div className="row" style={{ alignItems: "flex-start", gap: 14 }}>
                {most_popular_tour.image_url && (
                  <img
                    src={most_popular_tour.image_url}
                    alt={most_popular_tour.title}
                    onError={onImgError}
                    style={{
                      width: 72,
                      height: 56,
                      objectFit: "cover",
                      borderRadius: 10,
                      flexShrink: 0,
                    }}
                  />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {most_popular_tour.title}
                  </div>
                  <div className="row muted" style={{ gap: 6, fontSize: "0.86rem", flexWrap: "wrap" }}>
                    <Icon name="location" size={14} />
                    <span>{most_popular_tour.city}</span>
                    {most_popular_tour.start_date && (
                      <>
                        <span>·</span>
                        <Icon name="calendar" size={14} />
                        <span>{formatDate(most_popular_tour.start_date)}</span>
                      </>
                    )}
                  </div>
                  <div className="price mt-8" style={{ fontSize: "1.1rem", color: "var(--brand)" }}>
                    {formatPrice(most_popular_tour.price)}
                  </div>
                </div>
              </div>
            ) : (
              <p className="muted" style={{ margin: 0, fontSize: "0.92rem" }}>Нет данных</p>
            )}

            <div className="mt-16">
              <Link to="/employee/tours" className="btn btn--outline btn--sm">
                К путёвкам <Icon name="arrowRight" size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Самая дорогая */}
        <div className="card">
          <div className="card__body">
            <div className="row" style={{ marginBottom: 14 }}>
              <div className="stat-card__icon tone-purple" style={{ width: 40, height: 40, borderRadius: 10, fontSize: "1.1rem" }}>
                <Icon name="tag" size={18} />
              </div>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.05rem" }}>
                Самая дорогая путёвка
              </span>
            </div>

            {most_expensive_tour ? (
              <div className="row" style={{ alignItems: "flex-start", gap: 14 }}>
                {most_expensive_tour.image_url && (
                  <img
                    src={most_expensive_tour.image_url}
                    alt={most_expensive_tour.title}
                    onError={onImgError}
                    style={{
                      width: 72,
                      height: 56,
                      objectFit: "cover",
                      borderRadius: 10,
                      flexShrink: 0,
                    }}
                  />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {most_expensive_tour.title}
                  </div>
                  <div className="row muted" style={{ gap: 6, fontSize: "0.86rem", flexWrap: "wrap" }}>
                    <Icon name="location" size={14} />
                    <span>{most_expensive_tour.city}</span>
                    {most_expensive_tour.start_date && (
                      <>
                        <span>·</span>
                        <Icon name="calendar" size={14} />
                        <span>{formatDate(most_expensive_tour.start_date)}</span>
                      </>
                    )}
                  </div>
                  <div className="price mt-8" style={{ fontSize: "1.1rem", color: "#7c3aed" }}>
                    {formatPrice(most_expensive_tour.price)}
                  </div>
                </div>
              </div>
            ) : (
              <p className="muted" style={{ margin: 0, fontSize: "0.92rem" }}>Нет данных</p>
            )}

            <div className="mt-16">
              <Link to="/employee/tours" className="btn btn--outline btn--sm">
                К путёвкам <Icon name="arrowRight" size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Быстрые действия */}
      <div className="card mt-24">
        <div className="card__body">
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.05rem", marginBottom: 16 }}>
            Быстрые действия
          </div>
          <div className="row wrap" style={{ gap: 12 }}>
            <Link to="/employee/clients" className="btn btn--outline">
              <Icon name="users" size={16} /> Клиенты
            </Link>
            <Link to="/employee/tours" className="btn btn--outline">
              <Icon name="ticket" size={16} /> Путёвки
            </Link>
            <Link to="/employee/sales" className="btn btn--outline">
              <Icon name="money" size={16} /> Продажи
            </Link>
            <Link to="/employee/reports" className="btn btn--outline">
              <Icon name="chart" size={16} /> Отчёты
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
