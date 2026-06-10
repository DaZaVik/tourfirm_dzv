import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toursApi } from "../api/toursApi";
import TourCard from "../components/TourCard";
import Icon from "../components/Icon";
import { Field, Loader } from "../components/ui";
import { todayISO } from "../utils/format";

const FEATURES = [
  { icon: "🔎", title: "Поиск путёвок", text: "Удобный каталог с фильтрами по городу, датам, цене и типу отдыха. Быстрый подбор под запрос клиента." },
  { icon: "👥", title: "Учёт клиентов", text: "База клиентов с пожеланиями, выбранными путёвками, скидками и историей покупок." },
  { icon: "📊", title: "Журнал и отчёты", text: "Оформляйте продажи, учитывайте скидки, анализируйте выручку и популярные направления." },
];

const STEPS = [
  { n: "01", title: "Выберите направление", text: "Просмотрите каталог и найдите путёвку по параметрам." },
  { n: "02", title: "Оставьте заявку", text: "Заполните короткую форму — клиент сразу попадёт в CRM." },
  { n: "03", title: "Менеджер оформит продажу", text: "Сотрудник подберёт тур, применит скидку и оформит сделку." },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [tours, setTours] = useState(null);
  const [search, setSearch] = useState({ city: "", start_date: "", max_price: "" });

  useEffect(() => {
    toursApi.popular().then(setTours).catch(() => setTours([]));
  }, []);

  function submitSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.city) params.set("city", search.city);
    if (search.start_date) params.set("start_date", search.start_date);
    if (search.max_price) params.set("max_price", search.max_price);
    navigate(`/tours?${params.toString()}`);
  }

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="container hero__inner">
          <div>
            <span className="hero__eyebrow">
              <Icon name="star" size={14} /> Сервис подбора и учёта туров
            </span>
            <h1 className="hero__title">
              Подбор и учёт туристических путёвок в одной системе
            </h1>
            <p className="hero__subtitle">
              Ищите подходящие туры, ведите клиентов, оформляйте продажи и анализируйте спрос —
              всё в одном месте.
            </p>
            <div className="hero__actions">
              <Link to="/tours" className="btn btn--cta btn--lg">
                Найти путёвку <Icon name="arrowRight" size={18} />
              </Link>
              <Link to="/login" className="btn btn--light btn--lg">
                Войти как сотрудник
              </Link>
            </div>
            <div className="hero__stats">
              <div className="hero__stat">
                <b>14+</b>
                <span>направлений</span>
              </div>
              <div className="hero__stat">
                <b>1000+</b>
                <span>довольных клиентов</span>
              </div>
              <div className="hero__stat">
                <b>24/7</b>
                <span>поддержка</span>
              </div>
            </div>
          </div>

          <form className="search-card" onSubmit={submitSearch}>
            <h3>
              <Icon name="search" size={18} /> Быстрый поиск
            </h3>
            <Field label="Город / направление">
              <input
                className="input"
                placeholder="Например, Сочи"
                value={search.city}
                onChange={(e) => setSearch((s) => ({ ...s, city: e.target.value }))}
              />
            </Field>
            <Field label="Дата начала от">
              <input
                type="date"
                className="input"
                min={todayISO()}
                value={search.start_date}
                onChange={(e) => setSearch((s) => ({ ...s, start_date: e.target.value }))}
              />
            </Field>
            <Field label="Цена до, ₽">
              <input
                type="number"
                className="input"
                placeholder="100000"
                value={search.max_price}
                onChange={(e) => setSearch((s) => ({ ...s, max_price: e.target.value }))}
              />
            </Field>
            <button type="submit" className="btn btn--primary btn--block btn--lg mt-16">
              Поиск путёвок <Icon name="arrowRight" size={18} />
            </button>
          </form>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">Всё для вашей работы</span>
            <h2 className="section__title">Один инструмент — весь цикл продаж</h2>
            <p className="section__subtitle">
              От публичного каталога до внутренней CRM туристической фирмы.
            </p>
          </div>
          <div className="grid grid--3">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature">
                <div className="feature__icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOT TOURS */}
      <section className="section" style={{ background: "var(--surface)" }}>
        <div className="container">
          <div className="row row--between wrap" style={{ marginBottom: 32 }}>
            <div>
              <span className="eyebrow">
                <Icon name="fire" size={14} /> Горящие предложения
              </span>
              <h2 className="section__title" style={{ textAlign: "left", marginTop: 6 }}>
                Популярные путёвки прямо сейчас
              </h2>
            </div>
            <Link to="/tours" className="btn btn--outline">
              Весь каталог <Icon name="arrowRight" size={16} />
            </Link>
          </div>

          {tours === null ? (
            <Loader />
          ) : tours.length === 0 ? (
            <p className="muted center">Путёвки пока не добавлены.</p>
          ) : (
            <div className="grid grid--tours">
              {tours.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">Как это работает</span>
            <h2 className="section__title">Три шага до отпуска</h2>
          </div>
          <div className="grid grid--3">
            {STEPS.map((s) => (
              <div key={s.n} className="feature">
                <div style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", fontWeight: 800, color: "var(--brand)", opacity: 0.25 }}>
                  {s.n}
                </div>
                <h3 style={{ marginTop: 8 }}>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section--tight">
        <div className="container">
          <div className="cta-band">
            <h2>Готовы отправиться в путешествие?</h2>
            <p>Оставьте заявку — менеджер подберёт идеальный тур под ваши пожелания.</p>
            <div className="row" style={{ justifyContent: "center", gap: 12 }}>
              <Link to="/request" className="btn btn--light btn--lg">
                Оставить заявку <Icon name="send" size={18} />
              </Link>
              <Link to="/tours" className="btn btn--light btn--lg">
                Смотреть каталог
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
