"""Travel CRM — FastAPI backend.

Точка входа приложения. Здесь собираются все роутеры, настраивается CORS
и при старте создаётся администратор по умолчанию (admin / admin).
"""
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from core.security import hash_password
from database.db import Base, SessionLocal, engine, get_db
from database.models_DB import Employee, Tour
from models.schemas import TourOut
from routes import auth, clients, reports, requests, sales, tours


def init_db() -> None:
    """Создаёт таблицы (если их нет) и заводит администратора по умолчанию."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(Employee).filter(Employee.login == "admin").first() is None:
            db.add(
                Employee(
                    full_name="Администратор",
                    login="admin",
                    password_hash=hash_password("admin"),
                    role="admin",
                )
            )
            db.commit()
        # Демо-сотрудник (логин рекламируется на странице входа/настроек).
        if db.query(Employee).filter(Employee.login == "manager").first() is None:
            db.add(
                Employee(
                    full_name="Петров Пётр Петрович",
                    login="manager",
                    password_hash=hash_password("manager"),
                    role="employee",
                )
            )
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Travel CRM API",
    description="Веб-система для поиска, подбора и учёта туристических путёвок",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tours.router)
app.include_router(clients.router)
app.include_router(sales.router)
app.include_router(reports.router)
app.include_router(requests.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "Travel CRM API", "docs": "/docs"}


@app.get("/popular", response_model=list[TourOut])
def popular(db: Session = Depends(get_db)):
    """Популярные/горящие путёвки для главной страницы (публичный эндпоинт)."""
    from datetime import date, timedelta

    today = date.today()
    hot = (
        db.query(Tour)
        .filter(Tour.start_date >= today)
        .filter(Tour.start_date <= today + timedelta(days=5))
        .filter(Tour.available_count > 0)
        .order_by(Tour.start_date.asc())
        .limit(8)
        .all()
    )
    if hot:
        return hot
    # запасной вариант: просто доступные путёвки
    return (
        db.query(Tour)
        .filter(Tour.available_count > 0)
        .order_by(Tour.price.desc())
        .limit(8)
        .all()
    )
