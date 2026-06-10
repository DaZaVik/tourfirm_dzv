import { useCallback, useEffect, useState } from "react";
import { salesApi } from "../api/salesApi";
import { toursApi } from "../api/toursApi";
import { clientsApi } from "../api/clientsApi";
import Icon from "../components/Icon";
import { Loader, EmptyState, Modal, ConfirmDialog } from "../components/ui";
import SaleForm from "../components/forms/SaleForm";
import { formatPrice, formatDate } from "../utils/format";
import { useToast } from "../context/ToastContext";

export default function SalesPage() {
  const toast = useToast();

  // Данные
  const [sales, setSales] = useState(null);
  const [allTours, setAllTours] = useState([]);
  const [availableTours, setAvailableTours] = useState([]);
  const [clients, setClients] = useState([]);

  // Фильтры
  const [filterDate, setFilterDate] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterTourId, setFilterTourId] = useState("");

  // Модалка создания
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Диалог удаления
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Загрузка туров и клиентов для форм (один раз)
  useEffect(() => {
    toursApi.list({}).then(setAllTours).catch(() => setAllTours([]));
    toursApi.list({ available_only: true }).then(setAvailableTours).catch(() => setAvailableTours([]));
    clientsApi.list({}).then(setClients).catch(() => setClients([]));
  }, []);

  // Загрузка продаж с фильтрами
  const loadSales = useCallback(() => {
    setSales(null);
    const params = {};
    if (filterDate) params.sale_date = filterDate;
    if (filterEmployee.trim()) params.employee_name = filterEmployee.trim();
    if (filterTourId) params.tour_id = Number(filterTourId);
    salesApi
      .list(params)
      .then(setSales)
      .catch((err) => {
        toast.error(err.message || "Ошибка загрузки продаж");
        setSales([]);
      });
  }, [filterDate, filterEmployee, filterTourId, toast]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  function handleReset() {
    setFilterDate("");
    setFilterEmployee("");
    setFilterTourId("");
  }

  async function handleCreateSale(data) {
    setSubmitting(true);
    try {
      await salesApi.create(data);
      toast.success("Продажа оформлена");
      setModalOpen(false);
      // Обновляем список доступных туров после продажи
      toursApi.list({ available_only: true }).then(setAvailableTours).catch(() => {});
      toursApi.list({}).then(setAllTours).catch(() => {});
      loadSales();
    } catch (err) {
      toast.error(err.message || "Не удалось оформить продажу");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await salesApi.remove(deleteTarget.id);
      toast.success("Продажа удалена, остаток возвращён на склад");
      setDeleteTarget(null);
      loadSales();
      toursApi.list({ available_only: true }).then(setAvailableTours).catch(() => {});
      toursApi.list({}).then(setAllTours).catch(() => {});
    } catch (err) {
      toast.error(err.message || "Ошибка удаления продажи");
    } finally {
      setDeleteLoading(false);
    }
  }

  // Итоги по загруженным данным
  const totalRevenue = Array.isArray(sales)
    ? sales.reduce((sum, s) => sum + Number(s.total_price || 0), 0)
    : 0;
  const totalDiscount = Array.isArray(sales)
    ? sales.reduce((sum, s) => sum + Number(s.discount_amount || 0), 0)
    : 0;

  return (
    <>
      {/* Шапка страницы */}
      <div className="page-head">
        <div>
          <h1 className="page-title">Журнал продаж</h1>
          <p className="page-subtitle">История оформленных путёвок и выручка</p>
        </div>
        <button
          className="btn btn--primary"
          onClick={() => setModalOpen(true)}
        >
          <Icon name="plus" size={16} />
          Оформить продажу
        </button>
      </div>

      {/* Фильтры */}
      <div className="filters">
        <div className="filters__grid">
          <div className="field">
            <label className="field__label">Дата продажи</label>
            <input
              type="date"
              className="input"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field__label">Сотрудник</label>
            <input
              className="input"
              placeholder="Имя сотрудника…"
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field__label">Путёвка</label>
            <select
              className="select"
              value={filterTourId}
              onChange={(e) => setFilterTourId(e.target.value)}
            >
              <option value="">— Все путёвки —</option>
              {allTours.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.city})
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ display: "flex", alignItems: "flex-end" }}>
            <button className="btn btn--outline btn--sm" onClick={handleReset}>
              Сбросить
            </button>
          </div>
        </div>
      </div>

      {/* Таблица */}
      {sales === null ? (
        <Loader />
      ) : sales.length === 0 ? (
        <EmptyState
          icon="💳"
          title="Продаж не найдено"
          description="Измените фильтры или оформите первую продажу"
        />
      ) : (
        <>
          <div className="table-wrap">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="id-cell">ID</th>
                    <th>Сотрудник</th>
                    <th>Клиент</th>
                    <th>Путёвка</th>
                    <th className="num">Кол-во</th>
                    <th>Дата продажи</th>
                    <th className="num">Сумма без скидки</th>
                    <th className="num">Скидка</th>
                    <th className="num">Итог</th>
                    <th className="table-actions">Действие</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id}>
                      <td className="id-cell muted">#{sale.id}</td>
                      <td>{sale.employee_name}</td>
                      <td>{sale.client_name || <span className="muted">—</span>}</td>
                      <td>{sale.tour_title}</td>
                      <td className="num">{sale.quantity}</td>
                      <td>{formatDate(sale.sale_date)}</td>
                      <td className="num">{formatPrice(sale.base_price)}</td>
                      <td className="num">
                        {Number(sale.discount_amount) > 0 ? (
                          <span style={{ color: "var(--danger)" }}>
                            − {formatPrice(sale.discount_amount)}
                          </span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="num">
                        <strong>{formatPrice(sale.total_price)}</strong>
                      </td>
                      <td className="table-actions">
                        <button
                          className="btn btn--ghost btn--icon btn--sm"
                          title="Удалить продажу"
                          onClick={() => setDeleteTarget(sale)}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Итоговая строка */}
          <div
            className="row row--between"
            style={{
              padding: "14px 20px",
              background: "var(--surface-2)",
              borderRadius: "0 0 10px 10px",
              borderTop: "1px solid var(--border)",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <span className="muted" style={{ fontSize: "0.9rem" }}>
              Всего записей: <strong style={{ color: "var(--ink)" }}>{sales.length}</strong>
            </span>
            <span className="muted" style={{ fontSize: "0.9rem" }}>
              Суммарная скидка:{" "}
              <strong style={{ color: totalDiscount > 0 ? "var(--danger)" : "var(--ink)" }}>
                − {formatPrice(totalDiscount)}
              </strong>
            </span>
            <span className="muted" style={{ fontSize: "0.9rem" }}>
              Суммарная выручка:{" "}
              <strong style={{ color: "var(--success)", fontSize: "1rem" }}>
                {formatPrice(totalRevenue)}
              </strong>
            </span>
          </div>
        </>
      )}

      {/* Модалка оформления продажи */}
      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title="Оформить продажу"
        wide
      >
        <SaleForm
          tours={availableTours}
          clients={clients}
          onSubmit={handleCreateSale}
          onCancel={() => setModalOpen(false)}
          submitting={submitting}
        />
      </Modal>

      {/* Диалог подтверждения удаления */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => !deleteLoading && setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Удалить продажу?"
        message={
          deleteTarget
            ? `Продажа #${deleteTarget.id} — «${deleteTarget.tour_title}» (${deleteTarget.client_name || "без клиента"}) будет удалена. Остаток мест по данной путёвке будет возвращён на склад.`
            : ""
        }
        confirmText="Удалить"
        danger
        loading={deleteLoading}
      />
    </>
  );
}
