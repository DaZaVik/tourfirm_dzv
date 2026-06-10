# Travel CRM — веб-система подбора и учёта туристических путёвок

Курсовой fullstack-проект: публичный сайт подбора туров + внутренняя CRM для сотрудников
туристической фирмы. Реализованы все требования задания:
каталог с поиском и фильтрами, заявки, управление клиентами и путёвками, оформление
продаж со скидками и списанием остатков, журнал продаж и **6 аналитических отчётов**.

**Стек:** FastAPI · SQLAlchemy · PostgreSQL · React 19 · Vite · React Router.

---

## Быстрый старт (Docker — всё одной командой)

```bash
docker compose up --build
```

- Фронтенд: <http://localhost:8080>
- Backend API + Swagger: <http://localhost:8000/docs>
- БД наполняется демо-данными автоматически.

---

## Локальный запуск (разработка)

### 1. Backend (`bcak/`)

Нужен запущенный PostgreSQL с базой `tourfirm` (по умолчанию
`postgresql://postgres:admin@localhost:5432/tourfirm`; переопределяется переменной
окружения `DATABASE_URL`).

```bash
cd bcak
python -m venv venv
venv\Scripts\activate            # Windows  (Linux/macOS: source venv/bin/activate)
pip install -r requirements.txt

python seed_data.py              # создать таблицы и наполнить демо-данными
uvicorn main:app --reload        # http://localhost:8000
```

Таблицы и пользователь `admin/admin` создаются автоматически при старте сервера
(`init_db` в `main.py`). `seed_data.py` дополнительно добавляет 14 путёвок,
9 клиентов и 12 продаж со свежими (относительно сегодня) датами.

### 2. Frontend (`front/`)

```bash
cd front
npm install
npm run dev                      # http://localhost:5173
```

URL backend берётся из `VITE_API_URL` (по умолчанию `http://localhost:8000`).

---

## Демо-доступ

| Логин     | Пароль    | Роль          |
|-----------|-----------|---------------|
| `admin`   | `admin`   | Администратор |
| `manager` | `manager` | Сотрудник     |

---

## Структура проекта

```
bcak/                       # Backend (FastAPI)
├── main.py                 # приложение, CORS, init_db, /popular
├── core/                   # security (пароли, токены), deps (авторизация)
├── database/               # db.py (engine/session), models_DB.py (ORM)
├── models/schemas.py       # Pydantic-схемы (контракт API + валидация)
├── routes/                 # auth, clients, tours, sales, reports
├── services/               # sales_service, reports_service, recommendations_service
├── seed_data.py            # наполнение демо-данными
├── smoke_test.py           # смоук-тест всех эндпоинтов
└── alembic/                # миграции

front/                      # Frontend (React + Vite)
├── src/
│   ├── api/                # http-клиент + модули по сущностям
│   ├── components/         # Header, Footer, layouts, Icon, ui, forms/
│   ├── context/            # AuthContext, ToastContext
│   ├── pages/              # публичные + внутренние страницы
│   ├── utils/format.js     # форматирование (цены, даты)
│   └── styles/app.css      # дизайн-система
```

---

## Карта страниц

**Публичные:** `/` главная · `/tours` каталог · `/tours/:id` путёвка · `/request` заявка · `/login` вход.

**Внутренние** (требуют авторизации): `/employee` панель · `/employee/clients` клиенты ·
`/employee/clients/:id` карточка клиента · `/employee/tours` путёвки · `/employee/sales`
журнал продаж · `/employee/reports` отчёты · `/employee/settings` настройки.

---

## REST API (основное)

| Метод | Путь | Назначение |
|---|---|---|
| POST | `/auth/login` | вход сотрудника (токен) |
| GET | `/tours` | каталог: поиск, фильтры, сортировка |
| GET | `/tours/{id}` | публичная карточка путёвки (`/{id}/detail` — с клиентами и продажами, по токену) |
| POST/PUT/DELETE | `/tours…` | CRUD путёвок (требует токен) |
| GET/POST/PUT/DELETE | `/clients…` | CRUD клиентов, привязка путёвки, рекомендации |
| GET/POST/DELETE | `/sales…` | журнал и оформление продаж |
| GET | `/reports/dashboard` | сводка для панели |
| GET | `/reports/clients-by-city` | клиенты по городу |
| GET | `/reports/tours-by-start-date` | путёвки по дате начала |
| GET | `/reports/hot-tours` | горящие путёвки |
| GET | `/reports/discount-losses` | потери из-за скидок |
| GET | `/reports/most-expensive-tour` | самая дорогая путёвка |
| GET | `/reports/most-popular-tours` | самые популярные путёвки |

Полная интерактивная документация — на `/docs` (Swagger UI).

---

## Бизнес-логика продажи

При оформлении продажи (`POST /sales`) система:
1. проверяет наличие путёвки и что количество не превышает остаток;
2. берёт скидку клиента и считает `discount_amount = price·quantity·discount/100`;
3. считает `total_price = price·quantity − discount_amount`;
4. создаёт запись в журнале и **уменьшает остаток** путёвок;
5. при необходимости привязывает путёвку к клиенту.

Удаление ошибочной продажи возвращает остаток на склад.

---

## Тестирование

```bash
cd bcak
uvicorn main:app            # в одном терминале
python smoke_test.py        # в другом — прогон всех эндпоинтов
```
