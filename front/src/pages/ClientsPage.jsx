import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { clientsApi } from "../api/clientsApi";
import { toursApi } from "../api/toursApi";
import { salesApi } from "../api/salesApi";
import { useToast } from "../context/ToastContext";
import Icon from "../components/Icon";
import { Loader, EmptyState, Modal, ConfirmDialog } from "../components/ui";
import ClientForm from "../components/forms/ClientForm";
import SaleForm from "../components/forms/SaleForm";
import { formatPrice, formatDate } from "../utils/format";

export default function ClientsPage() {
  const navigate = useNavigate();
  const toast = useToast();

  // Список клиентов
  const [clients, setClients] = useState(null);
  const [loading, setLoading] = useState(true);

  // Фильтры
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");

  // Туры для формы продажи
  const [availableTours, setAvailableTours] = useState([]);

  // Модалки
  const [addOpen, setAddOpen] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [saleClient, setSaleClient] = useState(null);
  const [deleteClient, setDeleteClient] = useState(null);

  // Флаги submit
  const [submittingForm, setSubmittingForm] = useState(false);
  const [submittingSale, setSubmittingSale] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Debounce ref
  const debounceRef = useRef(null);

  const loadClients = useCallback(async (s, c) => {
    setLoading(true);
    try {
      const data = await clientsApi.list({ search: s || undefined, city: c || undefined });
      setClients(data);
    } catch (err) {
      toast.error(err.message || "Не удалось загрузить клиентов");
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Первичная загрузка
  useEffect(() => {
    loadClients(search, city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced поиск
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      loadClients(search, city);
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [search, city, loadClients]);

  // Загружаем доступные туры при открытии окна продажи
  useEffect(() => {
    if (!saleClient) return;
    toursApi
      .list({ available_only: true })
      .then((data) => setAvailableTours(data))
      .catch(() => setAvailableTours([]));
  }, [saleClient]);

  // --- Создание клиента ---
  async function handleCreate(data) {
    setSubmittingForm(true);
    try {
      await clientsApi.create(data);
      toast.success("Клиент добавлен");
      setAddOpen(false);
      loadClients(search, city);
    } catch (err) {
      toast.error(err.message || "Ошибка при создании клиента");
    } finally {
      setSubmittingForm(false);
    }
  }

  // --- Редактирование клиента ---
  async function handleUpdate(data) {
    setSubmittingForm(true);
    try {
      await clientsApi.update(editClient.id, data);
      toast.success("Данные клиента обновлены");
      setEditClient(null);
      loadClients(search, city);
    } catch (err) {
      toast.error(err.message || "Ошибка при обновлении клиента");
    } finally {
      setSubmittingForm(false);
    }
  }

  // --- Оформление продажи ---
  async function handleSale(data) {
    setSubmittingSale(true);
    try {
      await salesApi.create(data);
      toast.success("Продажа оформлена");
      setSaleClient(null);
      loadClients(search, city);
    } catch (err) {
      toast.error(err.message || "Ошибка при оформлении продажи");
    } finally {
      setSubmittingSale(false);
    }
  }

  // --- Удаление ---
  async function handleDelete() {
    setDeleting(true);
    try {
      await clientsApi.remove(deleteClient.id);
      toast.success("Клиент удалён");
      setDeleteClient(null);
      loadClients(search, city);
    } catch (err) {
      toast.error(err.message || "Ошибка при удалении клиента");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      {/* Заголовок страницы */}
      <div className="page-head">
        <div>
          <h1 className="page-title">Клиенты</h1>
          <p className="page-subtitle muted">Управление базой клиентов и их заявками</p>
        </div>
        <button className="btn btn--primary" onClick={() => setAddOpen(true)}>
          <Icon name="plus" size={17} />
          Добавить клиента
        </button>
      </div>

      {/* Панель поиска и фильтров */}
      <div className="toolbar">
        <div className="search-input">
          <span className="search-input__icon">
            <Icon name="search" size={16} />
          </span>
          <input
            className="input"
            placeholder="Поиск по ФИО, телефону, паспорту…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <input
          className="input"
          style={{ minWidth: 180, width: "auto" }}
          placeholder="Фильтр по городу"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>

      {/* Контент */}
      {loading ? (
        <Loader />
      ) : clients && clients.length === 0 ? (
        <EmptyState
          icon="👥"
          title="Клиентов пока нет"
          description={
            search || city
              ? "Ни одного клиента не найдено по вашему запросу. Попробуйте изменить фильтры."
              : "Добавьте первого клиента, нажав кнопку выше."
          }
          action={
            (search || city) && (
              <button
                className="btn btn--outline btn--sm"
                onClick={() => { setSearch(""); setCity(""); }}
              >
                Сбросить фильтры
              </button>
            )
          }
        />
      ) : (
        <div className="table-wrap">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>ФИО</th>
                  <th>Телефон</th>
                  <th>Паспорт</th>
                  <th className="num">Скидка, %</th>
                  <th>Желаемый город</th>
                  <th>Дата начала</th>
                  <th className="num">Макс. цена</th>
                  <th>Выбранная путёвка</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id}>
                    <td className="id-cell">#{client.id}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{client.full_name}</span>
                    </td>
                    <td>
                      <span className="row" style={{ gap: 6 }}>
                        <Icon name="phone" size={14} style={{ color: "var(--muted)" }} />
                        {client.phone}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontFamily: "monospace",
                          fontSize: "0.88rem",
                          color: "var(--ink-2)",
                        }}
                      >
                        {client.passport_number}
                      </span>
                    </td>
                    <td className="num">
                      {client.discount > 0 ? (
                        <span className="badge badge--success">{client.discount}%</span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>{client.desired_city || <span className="muted">—</span>}</td>
                    <td>
                      {client.desired_start_date ? (
                        formatDate(client.desired_start_date)
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="num">
                      {client.desired_max_price ? (
                        formatPrice(client.desired_max_price)
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      {client.selected_tour ? (
                        <span
                          className="chip"
                          style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                          title={client.selected_tour.title}
                        >
                          <Icon name="ticket" size={13} />
                          {client.selected_tour.title}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn btn--icon btn--sm btn--ghost"
                          title="Подробнее"
                          onClick={() => navigate(`/employee/clients/${client.id}`)}
                        >
                          <Icon name="eye" size={15} />
                        </button>
                        <button
                          className="btn btn--icon btn--sm btn--ghost"
                          title="Редактировать"
                          onClick={() => setEditClient(client)}
                        >
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          className="btn btn--icon btn--sm btn--outline"
                          title="Оформить продажу"
                          onClick={() => setSaleClient(client)}
                          style={{ color: "var(--success)" }}
                        >
                          <Icon name="money" size={15} />
                        </button>
                        <button
                          className="btn btn--icon btn--sm btn--ghost"
                          title="Удалить"
                          onClick={() => setDeleteClient(client)}
                          style={{ color: "var(--danger)" }}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Модалка: добавление клиента */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Новый клиент"
        wide
      >
        <ClientForm
          onSubmit={handleCreate}
          onCancel={() => setAddOpen(false)}
          submitting={submittingForm}
        />
      </Modal>

      {/* Модалка: редактирование клиента */}
      <Modal
        open={!!editClient}
        onClose={() => setEditClient(null)}
        title="Редактирование клиента"
        wide
      >
        {editClient && (
          <ClientForm
            initial={editClient}
            onSubmit={handleUpdate}
            onCancel={() => setEditClient(null)}
            submitting={submittingForm}
          />
        )}
      </Modal>

      {/* Модалка: оформление продажи */}
      <Modal
        open={!!saleClient}
        onClose={() => setSaleClient(null)}
        title="Оформить продажу"
        wide
      >
        {saleClient && (
          <SaleForm
            tours={availableTours}
            fixedClient={saleClient}
            onSubmit={handleSale}
            onCancel={() => setSaleClient(null)}
            submitting={submittingSale}
          />
        )}
      </Modal>

      {/* Подтверждение удаления */}
      <ConfirmDialog
        open={!!deleteClient}
        onClose={() => setDeleteClient(null)}
        onConfirm={handleDelete}
        title="Удалить клиента?"
        message={
          deleteClient
            ? `Клиент «${deleteClient.full_name}» будет удалён без возможности восстановления.`
            : ""
        }
        confirmText="Удалить"
        danger
        loading={deleting}
      />
    </>
  );
}
