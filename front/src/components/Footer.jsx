import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <div className="brand" style={{ color: "#fff" }}>
            <span className="brand__logo">✈</span>
            <span className="brand__name" style={{ color: "#fff" }}>
              Travel<span style={{ color: "#7dd3fc" }}>CRM</span>
            </span>
          </div>
          <p className="muted" style={{ color: "#94a3b8", marginTop: 14, maxWidth: 320 }}>
            Веб-система для поиска, подбора и учёта туристических путёвок. Современный инструмент
            для туристических агентств.
          </p>
        </div>
        <div className="footer-col">
          <h4>Навигация</h4>
          <Link to="/">Главная</Link>
          <Link to="/tours">Каталог путёвок</Link>
          <Link to="/request">Оставить заявку</Link>
          <Link to="/login">Вход для сотрудников</Link>
        </div>
        <div className="footer-col">
          <h4>Направления</h4>
          <Link to="/tours?city=Сочи">Сочи</Link>
          <Link to="/tours?city=Анталья">Турция</Link>
          <Link to="/tours?city=Мальдивы">Мальдивы</Link>
          <Link to="/tours?city=Дубай">ОАЭ</Link>
        </div>
        <div className="footer-col">
          <h4>Контакты</h4>
          <a href="tel:+78001234567">+7 800 123-45-67</a>
          <a href="mailto:hello@travelcrm.ru">hello@travelcrm.ru</a>
          <span style={{ color: "#94a3b8", fontSize: "0.92rem" }}>Москва, ул. Туристическая, 1</span>
        </div>
      </div>
      <div className="site-footer__bottom">
        © {new Date().getFullYear()} TravelCRM — учебный проект. Все направления вымышлены.
      </div>
    </footer>
  );
}
