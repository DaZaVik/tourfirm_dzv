import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Icon from "../components/Icon";

export default function NotFoundPage() {
  return (
    <>
      <Header />
      <div className="container" style={{ padding: "120px 0", textAlign: "center" }}>
        <div style={{ fontSize: "5rem", fontWeight: 800, color: "var(--brand)" }}>404</div>
        <h1 style={{ fontSize: "2rem", marginTop: 12 }}>Страница не найдена</h1>
        <p className="muted mt-8">Кажется, эта путёвка уже улетела. Попробуйте начать с главной.</p>
        <div className="row" style={{ justifyContent: "center", gap: 12, marginTop: 24 }}>
          <Link to="/" className="btn btn--primary">
            <Icon name="home" size={18} /> На главную
          </Link>
          <Link to="/tours" className="btn btn--outline">
            <Icon name="ticket" size={18} /> Каталог путёвок
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
