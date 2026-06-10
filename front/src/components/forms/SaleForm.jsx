import { useEffect, useMemo, useState } from "react";
import { Field } from "../ui";
import { formatPrice, todayISO } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

// Форма оформления продажи. Показывает живой расчёт скидки и итоговой суммы.
export default function SaleForm({ tours, clients, fixedTour, fixedClient, onSubmit, onCancel, submitting }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    employee_name: user?.full_name || "",
    client_id: fixedClient?.id ? String(fixedClient.id) : "",
    tour_id: fixedTour?.id ? String(fixedTour.id) : "",
    quantity: "1",
    sale_date: todayISO(),
  });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const selectedTour = useMemo(
    () => tours?.find((t) => String(t.id) === String(form.tour_id)) || fixedTour || null,
    [tours, form.tour_id, fixedTour]
  );
  const selectedClient = useMemo(
    () => clients?.find((c) => String(c.id) === String(form.client_id)) || fixedClient || null,
    [clients, form.client_id, fixedClient]
  );

  const calc = useMemo(() => {
    const price = Number(selectedTour?.price || 0);
    const qty = Number(form.quantity || 0);
    const discount = Number(selectedClient?.discount || 0);
    const base = price * qty;
    const discountAmount = (base * discount) / 100;
    return { base, discountAmount, total: base - discountAmount, discount };
  }, [selectedTour, selectedClient, form.quantity]);

  const available = selectedTour?.available_count ?? 0;

  useEffect(() => {
    if (fixedTour) setForm((f) => ({ ...f, tour_id: String(fixedTour.id) }));
  }, [fixedTour]);

  function validate() {
    const er = {};
    if (!form.employee_name.trim()) er.employee_name = "Укажите сотрудника";
    if (!form.tour_id) er.tour_id = "Выберите путёвку";
    const qty = Number(form.quantity);
    if (!(qty > 0)) er.quantity = "Количество больше 0";
    else if (qty > available) er.quantity = `Доступно только ${available}`;
    if (!form.sale_date) er.sale_date = "Укажите дату";
    setErrors(er);
    return Object.keys(er).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      employee_name: form.employee_name.trim(),
      client_id: form.client_id ? Number(form.client_id) : null,
      tour_id: Number(form.tour_id),
      quantity: Number(form.quantity),
      sale_date: form.sale_date,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="stack">
        <Field label="Сотрудник" required error={errors.employee_name}>
          <input className="input" value={form.employee_name} onChange={set("employee_name")} />
        </Field>

        <Field label="Клиент" hint="Скидка клиента применится автоматически">
          {fixedClient ? (
            <input className="input" value={fixedClient.full_name} disabled />
          ) : (
            <select className="select" value={form.client_id} onChange={set("client_id")}>
              <option value="">— без привязки к клиенту —</option>
              {(clients || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} {c.discount ? `(скидка ${c.discount}%)` : ""}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field label="Путёвка" required error={errors.tour_id}>
          {fixedTour ? (
            <input className="input" value={`${fixedTour.title} — ${formatPrice(fixedTour.price)}`} disabled />
          ) : (
            <select className="select" value={form.tour_id} onChange={set("tour_id")}>
              <option value="">— выберите путёвку —</option>
              {(tours || []).map((t) => (
                <option key={t.id} value={t.id} disabled={!t.available_count}>
                  {t.title} — {formatPrice(t.price)} (ост. {t.available_count ?? 0})
                </option>
              ))}
            </select>
          )}
        </Field>

        <div className="form-grid">
          <Field label="Количество" required error={errors.quantity} hint={selectedTour ? `В наличии: ${available}` : ""}>
            <input type="number" min="1" max={available || undefined} className="input" value={form.quantity} onChange={set("quantity")} />
          </Field>
          <Field label="Дата продажи" required error={errors.sale_date}>
            <input type="date" className="input" value={form.sale_date} onChange={set("sale_date")} />
          </Field>
        </div>

        {selectedTour && (
          <div className="card" style={{ background: "var(--surface-2)" }}>
            <div className="card__body" style={{ padding: 16 }}>
              <div className="spec-list" style={{ gap: 0 }}>
                <div className="spec-list__row" style={{ padding: "8px 0" }}>
                  <span>Сумма без скидки</span>
                  <span>{formatPrice(calc.base)}</span>
                </div>
                <div className="spec-list__row" style={{ padding: "8px 0" }}>
                  <span>Скидка клиента ({calc.discount}%)</span>
                  <span style={{ color: "var(--danger)" }}>− {formatPrice(calc.discountAmount)}</span>
                </div>
                <div className="spec-list__row" style={{ padding: "8px 0", borderBottom: "none" }}>
                  <span style={{ fontWeight: 700, color: "var(--ink)" }}>Итого к оплате</span>
                  <span style={{ fontWeight: 800, color: "var(--success)", fontSize: "1.1rem" }}>
                    {formatPrice(calc.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="modal__footer" style={{ padding: "18px 0 0", borderTop: "none" }}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Отмена</button>
        <button type="submit" className="btn btn--primary" disabled={submitting || available <= 0}>
          {submitting ? "Оформление…" : "Оформить продажу"}
        </button>
      </div>
    </form>
  );
}
