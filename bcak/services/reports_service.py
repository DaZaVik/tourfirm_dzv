"""Аналитические отчёты (раздел 4.2.8 ТЗ)."""
from datetime import date, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from database.models_DB import Client, Sale, Tour
from models.schemas import (
    DashboardStats,
    DiscountLossItem,
    DiscountLossReport,
    PopularTour,
    TourBrief,
)

HOT_TOUR_DAYS = 5


def clients_by_city(db: Session, city: str) -> list[Client]:
    """4.2.8.1 — клиенты, выбравшие заданный город в пожеланиях."""
    return (
        db.query(Client)
        .filter(Client.desired_city.ilike(f"%{city.strip()}%"))
        .order_by(Client.full_name.asc())
        .all()
    )


def tours_by_start_date(db: Session, start_date: date) -> list[Tour]:
    """4.2.8.2 — путёвки с заданной датой начала."""
    return (
        db.query(Tour)
        .filter(Tour.start_date == start_date)
        .order_by(Tour.price.desc())
        .all()
    )


def hot_tours(db: Session, current_date: date | None = None) -> list[Tour]:
    """4.2.8.3 — горящие путёвки (старт в ближайшие 5 дней, есть в наличии)."""
    today = current_date or date.today()
    return (
        db.query(Tour)
        .filter(Tour.start_date >= today)
        .filter(Tour.start_date <= today + timedelta(days=HOT_TOUR_DAYS))
        .filter(Tour.available_count > 0)
        .order_by(Tour.start_date.asc())
        .all()
    )


def discount_losses(db: Session) -> DiscountLossReport:
    """4.2.8.4 — потери фирмы из-за скидок постоянных клиентов."""
    sales = (
        db.query(Sale)
        .options(joinedload(Sale.client), joinedload(Sale.tour))
        .filter(Sale.discount_amount > 0)
        .order_by(Sale.discount_amount.desc())
        .all()
    )
    items = []
    total = 0.0
    for s in sales:
        amount = float(s.discount_amount or 0)
        total += amount
        # Процент скидки берём из зафиксированных при продаже сумм,
        # а не из текущей записи клиента (она могла измениться/удалиться).
        base = float(s.base_price or 0)
        pct = round(amount / base * 100, 2) if base > 0 else None
        items.append(
            DiscountLossItem(
                sale_id=s.id,
                client_name=s.client.full_name if s.client else "(клиент удалён)",
                tour_title=s.tour.title if s.tour else "(путёвка удалена)",
                discount=pct,
                discount_amount=amount,
            )
        )
    return DiscountLossReport(total_loss=round(total, 2), items=items)


def most_expensive_tour(db: Session, current_date: date | None = None) -> Tour | None:
    """4.2.8.5 — самая дорогая доступная путёвка (старт не прошёл)."""
    today = current_date or date.today()
    return (
        db.query(Tour)
        .filter(Tour.available_count > 0)
        .filter(Tour.start_date >= today)
        .order_by(Tour.price.desc())
        .first()
    )


def most_popular_tours(db: Session, limit: int = 10) -> list[PopularTour]:
    """4.2.8.6 — самые популярные путёвки (по сумме количества продаж)."""
    rows = (
        db.query(
            Tour.id,
            Tour.title,
            Tour.city,
            func.coalesce(func.sum(Sale.quantity), 0).label("sales_count"),
            func.coalesce(func.sum(Sale.total_price), 0).label("revenue"),
        )
        .join(Sale, Sale.tour_id == Tour.id)
        .group_by(Tour.id, Tour.title, Tour.city)
        .order_by(func.sum(Sale.quantity).desc())
        .limit(limit)
        .all()
    )
    return [
        PopularTour(
            tour_id=r.id,
            title=r.title,
            city=r.city,
            sales_count=int(r.sales_count),
            total_revenue=round(float(r.revenue), 2),
        )
        for r in rows
    ]


def dashboard_stats(db: Session) -> DashboardStats:
    """4.2.2 — сводка для рабочей панели сотрудника."""
    clients_count = db.query(func.count(Client.id)).scalar() or 0
    tours_count = db.query(func.count(Tour.id)).scalar() or 0
    sales_count = db.query(func.count(Sale.id)).scalar() or 0
    total_revenue = float(db.query(func.coalesce(func.sum(Sale.total_price), 0)).scalar() or 0)
    hot_count = len(hot_tours(db))

    popular = most_popular_tours(db, limit=1)
    most_popular = None
    if popular:
        t = db.get(Tour, popular[0].tour_id)
        if t:
            most_popular = TourBrief.model_validate(t)

    expensive = most_expensive_tour(db)
    most_expensive = TourBrief.model_validate(expensive) if expensive else None

    return DashboardStats(
        clients_count=clients_count,
        tours_count=tours_count,
        sales_count=sales_count,
        hot_tours_count=hot_count,
        total_revenue=round(total_revenue, 2),
        most_popular_tour=most_popular,
        most_expensive_tour=most_expensive,
    )
