import { useCallback, useEffect, useState } from "react";
import { toursApi } from "../api/toursApi";
import { clientsApi } from "../api/clientsApi";
import { salesApi } from "../api/salesApi";
import { useToast } from "../context/ToastContext";
import Icon from "../components/Icon";
import { Loader, EmptyState, Modal, ConfirmDialog } from "../components/ui";
import TourForm from "../components/forms/TourForm";
import SaleForm from "../components/forms/SaleForm";
import { formatPrice, formatDate } from "../utils/format";

const TOUR_TYPES = ["пляжный", "экскурсионный", "люкс", "активный", "гастрономический", "лечебный"];

// Обрезает длинную строку услуг до указанного числа символов
function truncate(str, max = 48) {
  if (!str) return "—";
  if (str.length <= max) return str;
  return str.slice(0, max) + "…";
}

export default function EmployeeToursPage() {
  const toast = useToast();

  // --- список туров ---
  const [tours, setTours] = useState(null);
  const [search, setSearch] = useState("");
  const [tourType, setTourType] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  // --- детальный просмотр ---
  const [detailTour, setDetailTour] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  // --- клиенты путёвки: добавление / удаление со стороны тура ---
  const [allClients, setAllClients] = useState([]);
  const [attachClientId, setAttachClientId] = useState("");
  const [attachLoading, setAttachLoading] = useState(false);
  const [detachingId, setDetachingId] = useState(null);

  // --- редактирование / создание ---
  const [editTour, setEditTour] = useState(null); // null = создание, объект = редактирование
  const [editOpen, setEditOpen] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);

  // --- продажа ---
  const [saleTour, setSaleTour] = useState(null);
  const [saleOpen, setSaleOpen] = useState(false);
  const [saleClients, setSaleClients] = useState([]);
  const [saleClientsLoading, setSaleClientsLoading] = useState(false);
  const [saleSubmitting, setSaleSubmitting] = useState(false);

  // --- удаление ---
  const [deleteTour, setDeleteTour] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // --- загрузка списка ---
  const loadTours = useCallback(async () => {
    setTours(null);
    try {
      const params = {
        sort_by: "start_date",
        order: "asc",
      };
      if (search.trim()) params.search = search.trim();
      if (tourType) params.tour_type = tourType;
      if (availableOnly) params.available_only = true;
      const data = await toursApi.list(params);
      setTours(data);
    } catch (err) {
      toast.error(err.message || "Не удалось загрузить путёвки");
      setTours([]);
    }
  }, [search, tourType, availableOnly, toast]);

  useEffect(() => {
    const t = setTimeout(loadTours, 300);
    return () => clearTimeout(t);
  }, [loadTours]);

  // --- открыть детальный просмотр ---
  async function openDetail(tour) {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailTour(null);
    try {
      const data = await toursApi.getDetail(tour.id);
      setDetailTour(data);
      // список всех клиентов — для выпадашки «добавить клиента к путёвке»
      clientsApi.list({}).then(setAllClients).catch(() => setAllClients([]));
    } catch (err) {
      toast.error(err.message || "Не удалось загрузить данные путёвки");
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setDetailOpen(false);
    setDetailTour(null);
    setAttachClientId("");
  }

  // --- привязать клиента к путёвке (раздел задания: добавление клиентов для заданной путёвки) ---
  async function handleAttachClient() {
    if (!attachClientId || !detailTour) return;
    setAttachLoading(true);
    try {
      await clientsApi.assignTour(attachClientId, detailTour.id);
      toast.success("Клиент привязан к путёвке");
      setAttachClientId("");
      setDetailTour(await toursApi.getDetail(detailTour.id));
    } catch (err) {
      toast.error(err.message || "Не удалось привязать клиента");
    } finally {
      setAttachLoading(false);
    }
  }

  // --- отвязать клиента от путёвки ---
  async function handleDetachClient(client) {
    setDetachingId(client.id);
    try {
      await clientsApi.removeTour(client.id);
      toast.success(`Клиент ${client.full_name} отвязан от путёвки`);
      setDetailTour(await toursApi.getDetail(detailTour.id));
    } catch (err) {
      toast.error(err.message || "Не удалось отвязать клиента");
    } finally {
      setDetachingId(null);
    }
  }

  // --- открыть создание ---
  function openCreate() {
    setEditTour(null);
    setEditOpen(true);
  }

  // --- открыть редактирование ---
  function openEdit(tour) {
    setEditTour(tour);
    setEditOpen(true);
  }

  function closeEdit() {
    setEditOpen(false);
    setEditTour(null);
  }

  async function handleSaveTour(data) {
    setEditSubmitting(true);
    try {
      if (editTour) {
        await toursApi.update(editTour.id, data);
        toast.success("Путёвка обновлена");
      } else {
        await toursApi.create(data);
        toast.success("Путёвка добавлена");
      }
      closeEdit();
      loadTours();
    } catch (err) {
      toast.error(err.message || "Ошибка сохранения");
    } finally {
      setEditSubmitting(false);
    }
  }

  // --- открыть продажу ---
  async function openSale(tour) {
    setSaleTour(tour);
    setSaleOpen(true);
    setSaleClientsLoading(true);
    try {
      const data = await clientsApi.list({});
      setSaleClients(data);
    } catch {
      setSaleClients([]);
    } finally {
      setSaleClientsLoading(false);
    }
  }

  function closeSale() {
    setSaleOpen(false);
    setSaleTour(null);
    setSaleClients([]);
  }

  async function handleSaleSave(data) {
    setSaleSubmitting(true);
    try {
      await salesApi.create(data);
      toast.success("Продажа оформлена");
      closeSale();
      loadTours();
    } catch (err) {
      toast.error(err.message || "Ошибка оформления продажи");
    } finally {
      setSaleSubmitting(false);
    }
  }

  // --- удалить ---
  function openDelete(tour) {
    setDeleteTour(tour);
  }

  function closeDelete() {
    setDeleteTour(null);
  }

  async function handleDelete() {
    if (!deleteTour) return;
    setDeleteLoading(true);
    try {
      await toursApi.remove(deleteTour.id);
      toast.success(`Путёвка «${deleteTour.title}» удалена`);
      closeDelete();
      loadTours();
    } catch (err) {
      toast.error(err.message || "Не удалось удалить путёвку");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      {/* Шапка страницы */}
      <div className="page-head">
        <div>
          <h1 className="page-title">Путёвки</h1>
          <p className="page-subtitle">Управление каталогом туров и путёвок</p>
        </div>
        <button className="btn btn--primary" onClick={openCreate}>
          <Icon name="plus" size={16} />
          Добавить путёвку
        </button>
      </div>

      {/* Панель фильтров */}
      <div className="toolbar">
        <div className="search-input">
          <span className="search-input__icon">
            <Icon name="search" size={16} />
          </span>
          <input
            className="input"
            placeholder="Поиск по названию, городу…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select"
          value={tourType}
          onChange={(e) => setTourType(e.target.value)}
          style={{ minWidth: 160 }}
        >
          <option value="">Все типы</option>
          {TOUR_TYPES.map((t) => (
            <option key={t} value={t}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>

        <label className="row" style={{ gap: 8, cursor: "pointer", userSelect: "none" }}>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Только в наличии
        </label>
      </div>

      {/* Таблица */}
      {tours === null ? (
        <Loader />
      ) : tours.length === 0 ? (
        <EmptyState
          icon="🎫"
          title="Путёвок не найдено"
          description="Попробуйте изменить фильтры или добавьте новую путёвку"
          action={
            <button className="btn btn--primary" onClick={openCreate}>
              <Icon name="plus" size={16} /> Добавить путёвку
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="id-cell">ID</th>
                  <th>Название</th>
                  <th>Город</th>
                  <th>Дата начала</th>
                  <th>Дата окончания</th>
                  <th>Тип</th>
                  <th>Услуги</th>
                  <th className="num">Цена</th>
                  <th className="num">В наличии</th>
                  <th className="table-actions">Действия</th>
                </tr>
              </thead>
              <tbody>
                {tours.map((tour) => (
                  <tr key={tour.id}>
                    <td className="id-cell">{tour.id}</td>
                    <td>
                      <strong>{tour.title}</strong>
                    </td>
                    <td>
                      <span className="row" style={{ gap: 4 }}>
                        <Icon name="location" size={14} style={{ color: "var(--muted)", flexShrink: 0 }} />
                        {tour.city}
                      </span>
                    </td>
                    <td>{formatDate(tour.start_date)}</td>
                    <td>{formatDate(tour.end_date)}</td>
                    <td>
                      <span className="badge badge--type">{tour.tour_type}</span>
                    </td>
                    <td title={tour.services || ""}>
                      <span className="muted" style={{ fontSize: "0.85rem" }}>
                        {truncate(tour.services)}
                      </span>
                    </td>
                    <td className="num">
                      <span className="price">{formatPrice(tour.price)}</span>
                    </td>
                    <td className="num">
                      <span className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                        {tour.available_count === 0 ? (
                          <span className="badge badge--danger">0</span>
                        ) : (
                          <span>{tour.available_count}</span>
                        )}
                        {tour.is_hot && (
                          <span className="badge badge--hot" style={{ display: "inline-flex", gap: 3, alignItems: "center" }}>
                            <Icon name="fire" size={11} />
                            Горящий
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="table-actions">
                      <button
                        className="btn btn--icon btn--ghost btn--sm"
                        title="Подробнее"
                        onClick={() => openDetail(tour)}
                      >
                        <Icon name="eye" size={15} />
                      </button>
                      <button
                        className="btn btn--icon btn--ghost btn--sm"
                        title="Редактировать"
                        onClick={() => openEdit(tour)}
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        className="btn btn--icon btn--ghost btn--sm"
                        title="Оформить продажу"
                        onClick={() => openSale(tour)}
                        style={{ color: "var(--success)" }}
                      >
                        <Icon name="money" size={15} />
                      </button>
                      <button
                        className="btn btn--icon btn--ghost btn--sm"
                        title="Удалить"
                        onClick={() => openDelete(tour)}
                        style={{ color: "var(--danger)" }}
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
      )}

      {/* Модал: детальный просмотр */}
      <Modal
        open={detailOpen}
        onClose={closeDetail}
        title={detailTour ? detailTour.title : "Путёвка"}
        wide
      >
        {detailLoading || !detailTour ? (
          <Loader />
        ) : (
          <div className="stack">
            {/* Основная инфо */}
            <div className="spec-list">
              <div className="spec-list__row">
                <span>Город</span>
                <span>{detailTour.city}</span>
              </div>
              <div className="spec-list__row">
                <span>Тип</span>
                <span className="badge badge--type">{detailTour.tour_type}</span>
              </div>
              <div className="spec-list__row">
                <span>Даты</span>
                <span>
                  {formatDate(detailTour.start_date)} — {formatDate(detailTour.end_date)}
                </span>
              </div>
              {detailTour.duration_days != null && (
                <div className="spec-list__row">
                  <span>Продолжительность</span>
                  <span>{detailTour.duration_days} дн.</span>
                </div>
              )}
              <div className="spec-list__row">
                <span>Цена</span>
                <span className="price">{formatPrice(detailTour.price)}</span>
              </div>
              <div className="spec-list__row">
                <span>В наличии</span>
                <span>
                  {detailTour.available_count === 0 ? (
                    <span className="badge badge--danger">Нет мест</span>
                  ) : (
                    detailTour.available_count
                  )}
                  {detailTour.is_hot && (
                    <span className="badge badge--hot" style={{ marginLeft: 6, display: "inline-flex", gap: 3, alignItems: "center" }}>
                      <Icon name="fire" size={11} />
                      Горящий
                    </span>
                  )}
                </span>
              </div>
              <div className="spec-list__row">
                <span>Услуги</span>
                <span>{detailTour.services || "—"}</span>
              </div>
              {detailTour.description && (
                <div className="spec-list__row">
                  <span>Описание</span>
                  <span style={{ maxWidth: 420 }}>{detailTour.description}</span>
                </div>
              )}
            </div>

            {/* Клиенты */}
            <div>
              <h4 className="muted" style={{ marginBottom: 10, fontSize: "0.88rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                <Icon name="users" size={14} style={{ marginRight: 6 }} />
                Клиенты, выбравшие путёвку
              </h4>
              {!detailTour.clients || detailTour.clients.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.9rem" }}>Нет привязанных клиентов</p>
              ) : (
                <div className="table-wrap" style={{ marginBottom: 0 }}>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>ФИО</th>
                          <th>Телефон</th>
                          <th>Желаемый город</th>
                          <th className="table-actions"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailTour.clients.map((c) => (
                          <tr key={c.id}>
                            <td>{c.full_name}</td>
                            <td>
                              <span className="row" style={{ gap: 5 }}>
                                <Icon name="phone" size={13} style={{ color: "var(--muted)" }} />
                                {c.phone || "—"}
                              </span>
                            </td>
                            <td>{c.desired_city || "—"}</td>
                            <td className="table-actions">
                              <button
                                className="btn btn--icon btn--ghost btn--sm"
                                title="Отвязать клиента от путёвки"
                                style={{ color: "var(--danger)" }}
                                disabled={detachingId === c.id}
                                onClick={() => handleDetachClient(c)}
                              >
                                <Icon name="unlink" size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Добавление клиента к путёвке */}
              {(() => {
                const attachedIds = new Set((detailTour.clients || []).map((c) => c.id));
                const candidates = allClients.filter((c) => !attachedIds.has(c.id));
                return (
                  <div className="row wrap" style={{ gap: 10, marginTop: 12 }}>
                    <select
                      className="select"
                      value={attachClientId}
                      onChange={(e) => setAttachClientId(e.target.value)}
                      style={{ flex: 1, minWidth: 200 }}
                    >
                      <option value="">— выберите клиента —</option>
                      {candidates.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.full_name}{c.phone ? ` (${c.phone})` : ""}
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn btn--primary btn--sm"
                      disabled={!attachClientId || attachLoading}
                      onClick={handleAttachClient}
                    >
                      <Icon name="plus" size={14} />
                      {attachLoading ? "…" : "Добавить клиента"}
                    </button>
                  </div>
                );
              })()}
            </div>

            {/* Продажи */}
            <div>
              <h4 className="muted" style={{ marginBottom: 10, fontSize: "0.88rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                <Icon name="money" size={14} style={{ marginRight: 6 }} />
                Продажи
              </h4>
              {!detailTour.sales || detailTour.sales.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.9rem" }}>Продажи по этой путёвке отсутствуют</p>
              ) : (
                <div className="table-wrap" style={{ marginBottom: 0 }}>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Дата</th>
                          <th>Клиент</th>
                          <th>Сотрудник</th>
                          <th className="num">Кол-во</th>
                          <th className="num">Итого</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailTour.sales.map((s) => (
                          <tr key={s.id}>
                            <td>{formatDate(s.sale_date)}</td>
                            <td>{s.client_name || "—"}</td>
                            <td>{s.employee_name || "—"}</td>
                            <td className="num">{s.quantity}</td>
                            <td className="num">
                              <span className="price">{formatPrice(s.total_price)}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Модал: создание / редактирование */}
      <Modal
        open={editOpen}
        onClose={closeEdit}
        title={editTour ? "Редактировать путёвку" : "Добавить путёвку"}
        wide
      >
        <TourForm
          initial={editTour || undefined}
          onSubmit={handleSaveTour}
          onCancel={closeEdit}
          submitting={editSubmitting}
        />
      </Modal>

      {/* Модал: оформить продажу */}
      <Modal
        open={saleOpen}
        onClose={closeSale}
        title={saleTour ? `Продажа — ${saleTour.title}` : "Оформить продажу"}
        wide
      >
        {saleClientsLoading ? (
          <Loader label="Загрузка клиентов…" />
        ) : (
          <SaleForm
            tours={saleTour ? [saleTour] : []}
            clients={saleClients}
            fixedTour={saleTour}
            onSubmit={handleSaleSave}
            onCancel={closeSale}
            submitting={saleSubmitting}
          />
        )}
      </Modal>

      {/* Диалог удаления */}
      <ConfirmDialog
        open={!!deleteTour}
        onClose={closeDelete}
        onConfirm={handleDelete}
        title="Удалить путёвку"
        message={
          deleteTour
            ? `Вы уверены, что хотите удалить путёвку «${deleteTour.title}»? Это действие необратимо.`
            : ""
        }
        confirmText="Удалить"
        danger
        loading={deleteLoading}
      />
    </>
  );
}
