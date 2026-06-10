import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Field } from "../components/ui";
import Icon from "../components/Icon";

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/employee";

  const [form, setForm] = useState({ login: "admin", password: "admin" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.login.trim(), form.password);
      toast.success(`Добро пожаловать, ${user.full_name}!`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Не удалось войти");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <aside className="auth-aside">
        <div className="auth-aside__content">
          <Link to="/" className="brand" style={{ color: "#fff" }}>
            <span className="brand__logo" style={{ background: "rgba(255,255,255,0.18)" }}>✈</span>
            <span className="brand__name" style={{ color: "#fff" }}>
              Travel<span style={{ color: "#bae6fd" }}>CRM</span>
            </span>
          </Link>
          <h1 style={{ color: "#fff", fontSize: "2.4rem", marginTop: 40, lineHeight: 1.15 }}>
            Внутренняя система туристической фирмы
          </h1>
          <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "1.1rem", marginTop: 18, maxWidth: 420 }}>
            Управляйте клиентами, путёвками и продажами. Оформляйте сделки, считайте скидки и
            анализируйте спрос — всё в одном месте.
          </p>
        </div>
        <div className="auth-aside__content" style={{ display: "flex", gap: 28 }}>
          {[["Клиенты", "users"], ["Продажи", "money"], ["Отчёты", "trophy"]].map(([t, ic]) => (
            <div key={t} className="row" style={{ color: "rgba(255,255,255,0.92)" }}>
              <Icon name={ic} size={20} /> {t}
            </div>
          ))}
        </div>
      </aside>

      <div className="auth-form-wrap">
        <div className="auth-form">
          <h2 style={{ fontSize: "1.7rem" }}>Вход для сотрудников</h2>
          <p className="muted mt-8">Введите логин и пароль, чтобы продолжить</p>

          <form onSubmit={handleSubmit} className="stack mt-24">
            <Field label="Логин" error={error ? " " : ""}>
              <input
                className="input"
                value={form.login}
                onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))}
                placeholder="admin"
                autoFocus
              />
            </Field>
            <Field label="Пароль" error={error || ""}>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="••••••"
              />
            </Field>
            <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
              {loading ? "Вход…" : "Войти"}
              {!loading && <Icon name="arrowRight" size={18} />}
            </button>
          </form>

          <div className="auth-demo mt-24">
            <strong>Демо-доступ:</strong> логин <code>admin</code> · пароль <code>admin</code>
            <br />
            или <code>manager</code> / <code>manager</code>
          </div>

          <Link to="/" className="btn btn--ghost btn--block mt-16">
            <Icon name="arrowLeft" size={16} /> Вернуться на сайт
          </Link>
        </div>
      </div>
    </div>
  );
}
