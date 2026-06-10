import { useState } from "react";
import { Field } from "../ui";

const empty = {
  full_name: "", phone: "", passport_number: "", discount: "0",
  desired_city: "", desired_start_date: "", desired_end_date: "", desired_max_price: "",
};

// Форма создания/редактирования клиента. Валидация по разделу 12.1 ТЗ.
export default function ClientForm({ initial, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(initial
      ? {
          full_name: initial.full_name ?? "",
          phone: initial.phone ?? "",
          passport_number: initial.passport_number ?? "",
          discount: initial.discount != null ? String(initial.discount) : "0",
          desired_city: initial.desired_city ?? "",
          desired_start_date: initial.desired_start_date ?? "",
          desired_end_date: initial.desired_end_date ?? "",
          desired_max_price: initial.desired_max_price != null ? String(initial.desired_max_price) : "",
        }
      : {}),
  }));
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function validate() {
    const er = {};
    if (!form.full_name.trim()) er.full_name = "ФИО обязательно";
    if (!form.phone.trim()) er.phone = "Телефон обязателен";
    if (!form.passport_number.trim()) er.passport_number = "Паспорт обязателен";
    const d = Number(form.discount);
    if (Number.isNaN(d) || d < 0 || d > 100) er.discount = "Скидка от 0 до 100";
    if (form.desired_max_price && !(Number(form.desired_max_price) > 0))
      er.desired_max_price = "Цена должна быть больше 0";
    if (form.desired_start_date && form.desired_end_date && form.desired_end_date < form.desired_start_date)
      er.desired_end_date = "Дата окончания раньше начала";
    setErrors(er);
    return Object.keys(er).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      passport_number: form.passport_number.trim(),
      discount: Number(form.discount),
      desired_city: form.desired_city.trim() || null,
      desired_start_date: form.desired_start_date || null,
      desired_end_date: form.desired_end_date || null,
      desired_max_price: form.desired_max_price ? Number(form.desired_max_price) : null,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="stack">
        <Field label="ФИО" required error={errors.full_name}>
          <input className="input" value={form.full_name} onChange={set("full_name")} placeholder="Иванов Иван Иванович" />
        </Field>
        <div className="form-grid">
          <Field label="Телефон" required error={errors.phone}>
            <input className="input" value={form.phone} onChange={set("phone")} placeholder="+7 999 123-45-67" />
          </Field>
          <Field label="Номер паспорта" required error={errors.passport_number}>
            <input className="input" value={form.passport_number} onChange={set("passport_number")} placeholder="4512 123456" />
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Скидка, %" error={errors.discount} hint="Постоянным клиентам, 0–100">
            <input type="number" min="0" max="100" className="input" value={form.discount} onChange={set("discount")} />
          </Field>
          <Field label="Желаемый город">
            <input className="input" value={form.desired_city} onChange={set("desired_city")} placeholder="Сочи" />
          </Field>
        </div>
        <div className="form-grid--3">
          <Field label="Желаемая дата начала">
            <input type="date" className="input" value={form.desired_start_date} onChange={set("desired_start_date")} />
          </Field>
          <Field label="Желаемая дата конца" error={errors.desired_end_date}>
            <input type="date" className="input" value={form.desired_end_date} onChange={set("desired_end_date")} />
          </Field>
          <Field label="Макс. цена, ₽" error={errors.desired_max_price}>
            <input type="number" min="0" className="input" value={form.desired_max_price} onChange={set("desired_max_price")} placeholder="80000" />
          </Field>
        </div>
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
