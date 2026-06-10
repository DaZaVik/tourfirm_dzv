import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Icon from "./Icon";

// Публичная шапка сайта.
export default function Header() {
  const { isAuthenticated } = useAuth();
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand">
          <span className="brand__logo">✈</span>
          <span className="brand__name">
            Travel<span>CRM</span>
          </span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => `nav__link ${isActive ? "nav__link--active" : ""}`}>
            Главная
          </NavLink>
          <NavLink to="/tours" className={({ isActive }) => `nav__link ${isActive ? "nav__link--active" : ""}`}>
            Путёвки
          </NavLink>
          <span className="nav__sep" />
          {isAuthenticated ? (
            <Link to="/employee" className="btn btn--primary btn--sm">
              <Icon name="chart" size={16} /> Панель
            </Link>
          ) : (
            <Link to="/login" className="btn btn--primary btn--sm">
              <Icon name="logout" size={16} /> Вход для сотрудников
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
