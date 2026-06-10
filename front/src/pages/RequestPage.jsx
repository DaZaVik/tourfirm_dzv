import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toursApi } from "../api/toursApi";
import { requestApi } from "../api/clientsApi";
import Icon from "../components/Icon";
import { Field, Loader } from "../components/ui";
import { useToast } from "../context/ToastContext";
import { formatPrice, formatDate, onImgError } from "../utils/format";

export default function RequestPage() {
  const [searchParams] = useSearchParams();
  const tourId = searchParams.get("tour");
  const toast = useToast();

  const [selectedTour, setSelectedTour] = useState(null);
  const [tourLoading, setTourLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    passport_number: "",
    desired_city: "",
    desired_start_date: "",
    desired_end_date: "",
    desired_max_price: "",
    comment: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Загрузка тура по параметру ?tour=ID
  useEffect(() => {
    if (!tourId) return;
    setTourLoading(true);
    toursApi
      .get(tourId)
      .then((tour) => {
        setSelectedTour(tour);
        setForm((prev) => ({
          ...prev,
          desired_city: tour.city || "",
          desired_start_date: tour.start_date || "",
          desired_end_date: tour.end_date || "",
          desired_max_price: tour.price ? String(tour.price) : "",
        }));
      })
      .catch(() => {
        toast.error("Не удалось загрузить информацию о туре");
      })
      .finally(() => setTourLoading(false));
  }, [tourId]); // eslint-disable-line react-hooks/exhaustive-deps

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function validate() {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = "Обязательное поле";
    if (!form.phone.trim()) errs.phone = "Обязательное поле";
    if (!form.passport_number.trim()) errs.passport_number = "Обязательное поле";
    if (
      form.desired_start_date &&
      form.desired_end_date &&
      form.desired_end_date < form.desired_start_date
    ) {
      errs.desired_end_date = "Дата окончания не может быть раньше даты начала";
    }
    if (form.desired_max_price && Number(form.desired_max_price) <= 0) {
      errs.desired_max_price = "Цена должна быть больше 0";
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = {
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      passport_number: form.passport_number.trim(),
      discount: 0,
      desired_city: form.desired_city.trim() || null,
      desired_start_date: form.desired_start_date || null,
      desired_end_date: form.desired_end_date || null,
      desired_max_price:
        form.desired_max_price && Number(form.desired_max_price) > 0
          ? Number(form.desired_max_price)
          : null,
      comment: form.comment.trim() || null,
      selected_tour_id: selectedTour ? selectedTour.id : null,
    };

    setSubmitting(true);
    try {
      await requestApi.create(payload);
      toast.success("Заявка успешно отправлена!");
      setSuccess(true);
    } catch (err) {
      toast.error(err.message || "Ошибка при отправке заявки");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="container" style={{ paddingTop: 64, paddingBottom: 64, minHeight: "60vh" }}>
        <div
          style={{
            maxWidth: 540,
            margin: "0 auto",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: "var(--success-bg, #dcfce7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--success, #16a34a)",
            }}
          >
            <Icon name="check" size={40} />
          </div>
          <h2 style={{ margin: 0, fontSize: "1.75rem" }}>Заявка отправлена!</h2>
          <p className="muted" style={{ margin: 0, fontSize: "1.05rem", lineHeight: 1.6 }}>
            Ваша заявка принята. Менеджер свяжется с вами в ближайшее время для подбора
            подходящего тура и уточнения деталей.
          </p>
          <div className="row" style={{ justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            <Link to="/tours" className="btn btn--primary btn--lg">
              Каталог туров <Icon name="arrowRight" size={18} />
            </Link>
            <Link to="/" className="btn btn--outline btn--lg">
              На главную <Icon name="home" size={18} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 64 }}>
      {/* Заголовок */}
      <div className="section__head" style={{ marginBottom: 36 }}>
        <span className="eyebrow">
          <Icon name="send" size={14} /> Обратная связь
        </span>
        <h1 className="section__title" style={{ marginTop: 8 }}>
          Оставить заявку
        </h1>
        <p className="section__subtitle">
          Заполните форму — менеджер подберёт тур и свяжется с вами для оформления поездки.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: selectedTour ? "1fr 340px" : "1fr",
          gap: 32,
          alignItems: "start",
        }}
      >
        {/* Форма */}
        <div className="card">
          <div className="card__body">
            {tourLoading ? (
              <Loader label="Загружаем информацию о туре…" />
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <Field
                    label="ФИО"
                    required
                    error={errors.full_name}
                    className="col-span-2"
                  >
                    <input
                      className="input"
                      placeholder="Иванов Иван Иванович"
                      value={form.full_name}
                      onChange={(e) => set("full_name", e.target.value)}
                    />
                  </Field>

                  <Field label="Телефон" required error={errors.phone}>
                    <input
                      className="input"
                      type="tel"
                      placeholder="+7 (900) 000-00-00"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                    />
                  </Field>

                  <Field
                    label="Номер паспорта"
                    required
                    error={errors.passport_number}
                    hint="Серия и номер через пробел"
                  >
                    <input
                      className="input"
                      placeholder="1234 567890"
                      value={form.passport_number}
                      onChange={(e) => set("passport_number", e.target.value)}
                    />
                  </Field>

                  <Field
                    label="Желаемый город"
                    error={errors.desired_city}
                    className="col-span-2"
                  >
                    <input
                      className="input"
                      placeholder="Например, Сочи"
                      value={form.desired_city}
                      onChange={(e) => set("desired_city", e.target.value)}
                    />
                  </Field>

                  <Field label="Желаемая дата начала" error={errors.desired_start_date}>
                    <input
                      type="date"
                      className="input"
                      value={form.desired_start_date}
                      onChange={(e) => set("desired_start_date", e.target.value)}
                    />
                  </Field>

                  <Field label="Желаемая дата окончания" error={errors.desired_end_date}>
                    <input
                      type="date"
                      className="input"
                      value={form.desired_end_date}
                      min={form.desired_start_date || undefined}
                      onChange={(e) => set("desired_end_date", e.target.value)}
                    />
                  </Field>

                  <Field
                    label="Максимальная цена, ₽"
                    error={errors.desired_max_price}
                    className="col-span-2"
                  >
                    <input
                      type="number"
                      className="input"
                      placeholder="100000"
                      min={1}
                      value={form.desired_max_price}
                      onChange={(e) => set("desired_max_price", e.target.value)}
                    />
                  </Field>

                  <Field label="Комментарий" className="col-span-2">
                    <textarea
                      className="textarea"
                      rows={3}
                      placeholder="Пожелания, вопросы, дополнительная информация…"
                      value={form.comment}
                      onChange={(e) => set("comment", e.target.value)}
                    />
                  </Field>
                </div>

                <div className="row" style={{ justifyContent: "flex-end", marginTop: 24, gap: 12 }}>
                  <Link to="/tours" className="btn btn--ghost">
                    Отмена
                  </Link>
                  <button
                    type="submit"
                    className="btn btn--primary btn--lg"
                    disabled={submitting}
                  >
                    {submitting ? (
                      "Отправка…"
                    ) : (
                      <>
                        Отправить заявку <Icon name="send" size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Карточка выбранного тура */}
        {selectedTour && (
          <div
            className="card"
            style={{ position: "sticky", top: 24 }}
          >
            <div className="card__body">
              <p
                style={{
                  margin: "0 0 12px",
                  fontWeight: 600,
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--brand)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Icon name="ticket" size={14} /> Выбранная путёвка
              </p>

              {selectedTour.image_url && (
                <img
                  src={selectedTour.image_url}
                  alt={selectedTour.title}
                  onError={onImgError}
                  style={{
                    width: "100%",
                    height: 160,
                    objectFit: "cover",
                    borderRadius: 10,
                    marginBottom: 14,
                  }}
                />
              )}

              <h3 style={{ margin: "0 0 10px", fontSize: "1.05rem", lineHeight: 1.4 }}>
                {selectedTour.title}
              </h3>

              <div className="spec-list" style={{ fontSize: "0.9rem" }}>
                <div className="spec-list__row">
                  <span className="muted">
                    <Icon name="location" size={14} /> Город
                  </span>
                  <span>{selectedTour.city || "—"}</span>
                </div>
                <div className="spec-list__row">
                  <span className="muted">
                    <Icon name="calendar" size={14} /> Начало
                  </span>
                  <span>{formatDate(selectedTour.start_date)}</span>
                </div>
                <div className="spec-list__row">
                  <span className="muted">
                    <Icon name="calendar" size={14} /> Окончание
                  </span>
                  <span>{formatDate(selectedTour.end_date)}</span>
                </div>
                <div className="spec-list__row">
                  <span className="muted">
                    <Icon name="money" size={14} /> Цена
                  </span>
                  <span className="price">{formatPrice(selectedTour.price)}</span>
                </div>
              </div>

              {selectedTour.is_hot && (
                <div className="badge badge--hot" style={{ marginTop: 12, display: "inline-flex" }}>
                  <Icon name="fire" size={12} /> Горящий тур
                </div>
              )}

              <Link
                to={`/tours/${selectedTour.id}`}
                className="btn btn--outline btn--sm btn--block"
                style={{ marginTop: 14 }}
              >
                Подробнее о туре <Icon name="arrowRight" size={14} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
