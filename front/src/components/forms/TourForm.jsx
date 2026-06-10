import { useState } from "react";
import { Field } from "../ui";

const TOUR_TYPES = ["пляжный", "экскурсионный", "люкс", "активный", "гастрономический", "лечебный"];

const empty = {
  title: "", city: "", start_date: "", end_date: "", services: "",
  price: "", available_count: "", image_url: "", tour_type: "пляжный", description: "",
};

// Форма создания/редактирования путёвки. Валидация по разделу 12.2 ТЗ.
export default function TourForm({ initial, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(initial
      ? {
          ...initial,
          price: initial.price ?? "",
          available_count: initial.available_count ?? "",
          image_url: initial.image_url ?? "",
          description: initial.description ?? "",
        }
      : {}),
  }));
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function validate() {
    const er = {};
    if (!form.title.trim()) er.title = "Укажите название";
    if (!form.city.trim()) er.city = "Укажите город";
    if (!form.start_date) er.start_date = "Укажите дату начала";
    if (!form.end_date) er.end_date = "Укажите дату окончания";
    if (form.start_date && form.end_date && form.end_date < form.start_date)
      er.end_date = "Дата окончания раньше начала";
    if (!form.services.trim()) er.services = "Укажите услуги";
    if (!form.tour_type.trim()) er.tour_type = "Укажите тип";
    if (!(Number(form.price) > 0)) er.price = "Цена должна быть больше 0";
    if (!(Number(form.available_count) >= 0)) er.available_count = "Не может быть отрицательным";
    setErrors(er);
    return Object.keys(er).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      price: Number(form.price),
      available_count: Number(form.available_count),
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} id="tour-form">
      <div className="stack">
        <Field label="Название" required error={errors.title}>
          <input className="input" value={form.title} onChange={set("title")} placeholder="Сочи на 7 дней" />
        </Field>
        <div className="form-grid">
          <Field label="Город" required error={errors.city}>
            <input className="input" value={form.city} onChange={set("city")} placeholder="Сочи" />
          </Field>
          <Field label="Тип путёвки" required error={errors.tour_type}>
            <select className="select" value={form.tour_type} onChange={set("tour_type")}>
              {TOUR_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Дата начала" required error={errors.start_date}>
            <input type="date" className="input" value={form.start_date} onChange={set("start_date")} />
          </Field>
          <Field label="Дата окончания" required error={errors.end_date}>
            <input type="date" className="input" value={form.end_date} onChange={set("end_date")} />
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Цена, ₽" required error={errors.price}>
            <input type="number" min="0" className="input" value={form.price} onChange={set("price")} placeholder="75000" />
          </Field>
          <Field label="Количество в наличии" required error={errors.available_count}>
            <input type="number" min="0" className="input" value={form.available_count} onChange={set("available_count")} placeholder="4" />
          </Field>
        </div>
        <Field label="Услуги" required error={errors.services} hint="Через запятую: питание, трансфер…">
          <input className="input" value={form.services} onChange={set("services")} placeholder="питание, трансфер, экскурсия" />
        </Field>
        <Field label="Ссылка на изображение" hint="URL фотографии (необязательно)">
          <input className="input" value={form.image_url} onChange={set("image_url")} placeholder="https://…" />
        </Field>
        <Field label="Описание">
          <textarea className="textarea" value={form.description} onChange={set("description")} placeholder="Подробное описание путёвки" />
        </Field>
      </div>
      <div className="modal__footer" style={{ padding: "18px 0 0", borderTop: "none" }}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Отмена</button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Сохранение…" : "Сохранить"}
        </button>
      </div>
    </form>
  );
}
