import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Icon from "../components/Icon";
import { initials } from "../utils/format";

// Демо-доступы учебной системы
const DEMO_ACCOUNTS = [
  { login: "admin", password: "admin", role: "Администратор", tone: "tone-purple" },
  { login: "manager", password: "manager", role: "Сотрудник", tone: "tone-blue" },
];

// Реализованные возможности системы
const FEATURES = [
  "Публичный каталог туров с карточками и детальными страницами",
  "Поиск и фильтрация туров по городу, датам, типу, цене и услугам",
  "Форма онлайн-заявки для клиентов (без авторизации)",
  "Управление клиентами: создание, редактирование, привязка тура",
  "Управление путёвками: CRUD, типы, горящие туры, доступность",
  "Продажи со скидками: расчёт итоговой суммы, журнал операций",
  "6 отчётов: дашборд, клиенты по городу, туры по дате, горящие, потери на скидках, самый дорогой и популярный туры",
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const roleLabel = user?.role === "admin" ? "Администратор" : "Сотрудник";

  return (
    <>
      {/* Заголовок страницы */}
      <div className="page-head">
        <div>
          <h1 className="page-title">Настройки</h1>
          <p className="page-subtitle">Профиль, доступы и информация о системе</p>
        </div>
      </div>

      <div className="stack" style={{ gap: 20 }}>

        {/* ── Карточка профиля ── */}
        <div className="card">
          <div className="card__body">
            <div className="row" style={{ gap: 18, flexWrap: "wrap" }}>
              {/* Аватар */}
              <div
                className="avatar"
                style={{ width: 64, height: 64, fontSize: "1.4rem", flexShrink: 0 }}
              >
                {initials(user?.full_name)}
              </div>

              {/* Данные */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ fontSize: "1.3rem", margin: 0 }}>
                  {user?.full_name || "Сотрудник"}
                </h2>
                <div className="row mt-8" style={{ gap: 10, flexWrap: "wrap" }}>
                  <span className="muted" style={{ fontSize: "0.9rem" }}>
                    <Icon name="settings" size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                    {user?.login || "—"}
                  </span>
                  <span
                    className={`badge ${user?.role === "admin" ? "badge--type" : ""}`}
                    style={user?.role !== "admin" ? { background: "#eef4ff", color: "var(--brand-600)" } : {}}
                  >
                    {roleLabel}
                  </span>
                </div>
              </div>

              {/* Кнопка выхода */}
              <button className="btn btn--outline" onClick={handleLogout}>
                <Icon name="logout" size={16} />
                Выйти
              </button>
            </div>
          </div>
        </div>

        {/* ── Демо-доступы ── */}
        <div className="card">
          <div className="card__body">
            <div className="row" style={{ gap: 10, marginBottom: 14 }}>
              <div className={`stat-card__icon tone-orange`} style={{ width: 38, height: 38, borderRadius: 10, display: "grid", placeItems: "center" }}>
                <Icon name="card" size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Демо-доступы</h3>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Логин</th>
                    <th>Пароль</th>
                    <th>Роль</th>
                  </tr>
                </thead>
                <tbody>
                  {DEMO_ACCOUNTS.map((acc) => (
                    <tr key={acc.login}>
                      <td>
                        <code
                          style={{
                            background: "var(--surface-2)",
                            padding: "2px 8px",
                            borderRadius: 6,
                            color: "var(--brand-600)",
                            fontWeight: 700,
                            fontSize: "0.9rem",
                          }}
                        >
                          {acc.login}
                        </code>
                      </td>
                      <td>
                        <code
                          style={{
                            background: "var(--surface-2)",
                            padding: "2px 8px",
                            borderRadius: 6,
                            color: "var(--ink-2)",
                            fontWeight: 600,
                            fontSize: "0.9rem",
                          }}
                        >
                          {acc.password}
                        </code>
                      </td>
                      <td>
                        <span
                          className={`stat-card__icon ${acc.tone}`}
                          style={{ display: "inline-flex", padding: "3px 12px", borderRadius: 999, fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.02em" }}
                        >
                          {acc.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="muted mt-16" style={{ fontSize: "0.84rem", margin: "14px 0 0" }}>
              Это учебные учётные записи курсовой работы. Не используются в продакшне.
            </p>
          </div>
        </div>

        {/* ── О системе ── */}
        <div className="card">
          <div className="card__body">
            <div className="row" style={{ gap: 10, marginBottom: 14 }}>
              <div className="stat-card__icon tone-cyan" style={{ width: 38, height: 38, borderRadius: 10, display: "grid", placeItems: "center" }}>
                <Icon name="ticket" size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>О системе</h3>
            </div>

            <p style={{ margin: "0 0 16px", color: "var(--ink-2)", lineHeight: 1.6 }}>
              <strong>Travel CRM</strong> — учебная система управления турфирмой. Бэкенд реализован
              на <strong>FastAPI + PostgreSQL</strong>, фронтенд — на <strong>React + Vite</strong>.
              Контейнеризация фронта через Docker + Nginx.
            </p>

            <p className="muted" style={{ margin: "0 0 12px", fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Реализованные возможности
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {FEATURES.map((feat, i) => (
                <div key={i} className="row" style={{ gap: 10, alignItems: "flex-start" }}>
                  <span
                    className="stat-card__icon tone-green"
                    style={{ width: 26, height: 26, minWidth: 26, borderRadius: 7, display: "grid", placeItems: "center", marginTop: 1 }}
                  >
                    <Icon name="check" size={13} />
                  </span>
                  <span style={{ fontSize: "0.93rem", color: "var(--ink-2)", lineHeight: 1.5 }}>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Управление сотрудниками — заглушка ── */}
        <div className="card">
          <div className="card__body">
            <div className="row" style={{ gap: 10, marginBottom: 14 }}>
              <div className="stat-card__icon tone-purple" style={{ width: 38, height: 38, borderRadius: 10, display: "grid", placeItems: "center" }}>
                <Icon name="users" size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Управление сотрудниками</h3>
            </div>

            <div
              style={{
                background: "var(--surface-2)",
                border: "1px dashed var(--line)",
                borderRadius: "var(--radius-sm)",
                padding: "20px 22px",
              }}
            >
              <div className="row" style={{ gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
                <span style={{ fontSize: "1.6rem" }}>🔒</span>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <p style={{ margin: "0 0 8px", fontWeight: 600, color: "var(--ink-2)" }}>
                    Доступно администратору в расширенной версии
                  </p>
                  <p className="muted" style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.6 }}>
                    В текущей учебной версии аутентификация реализована через JWT-токены (/auth).
                    Создание, редактирование и удаление сотрудников планируется при расширении
                    бэкенда: отдельный роутер <code style={{ background: "#fff", padding: "1px 6px", borderRadius: 4, color: "var(--brand-600)" }}>/employees</code> с ролевой защитой (role: admin).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}
