import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/format";
import Icon from "./Icon";

const NAV = [
  { to: "/employee", end: true, icon: "chart", label: "Панель" },
  { to: "/employee/clients", icon: "users", label: "Клиенты" },
  { to: "/employee/tours", icon: "ticket", label: "Путёвки" },
  { to: "/employee/sales", icon: "money", label: "Продажи" },
  { to: "/employee/reports", icon: "trophy", label: "Отчёты" },
  { to: "/employee/settings", icon: "settings", label: "Настройки" },
];

export default function EmployeeLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="emp-shell">
      <aside className="emp-sidebar">
        <Link to="/" className="emp-sidebar__brand">
          <span className="brand__logo">✈</span>
          <span>TravelCRM</span>
        </Link>
        <nav className="emp-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `emp-nav__link ${isActive ? "emp-nav__link--active" : ""}`}
            >
              <span className="emp-nav__icon">
                <Icon name={item.icon} size={18} />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="emp-sidebar__foot">
          <Link to="/" className="emp-nav__link">
            <span className="emp-nav__icon">
              <Icon name="home" size={18} />
            </span>
            <span>На сайт</span>
          </Link>
        </div>
      </aside>

      <div className="emp-main">
        <div className="emp-topbar">
          <div>
            <strong style={{ fontSize: "1.05rem" }}>Рабочая панель</strong>
            <div className="muted" style={{ fontSize: "0.84rem" }}>
              Внутренняя система туристической фирмы
            </div>
          </div>
          <div className="row" style={{ gap: 16 }}>
            <div className="user-chip">
              <div className="avatar">{initials(user?.full_name)}</div>
              <div className="col" style={{ lineHeight: 1.2 }}>
                <strong style={{ fontSize: "0.9rem" }}>{user?.full_name || "Сотрудник"}</strong>
                <span className="muted" style={{ fontSize: "0.78rem" }}>
                  {user?.role === "admin" ? "Администратор" : "Сотрудник"}
                </span>
              </div>
            </div>
            <button className="btn btn--outline btn--sm" onClick={handleLogout}>
              <Icon name="logout" size={16} /> Выход
            </button>
          </div>
        </div>
        <div className="emp-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
