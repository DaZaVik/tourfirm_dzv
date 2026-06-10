"""Аналитические отчёты (разделы 8.5, 4.2.8 ТЗ)."""
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from core.deps import get_current_user
from database.db import get_db
from models.schemas import (
    ClientBrief,
    DashboardStats,
    DiscountLossReport,
    PopularTour,
    TourBrief,
    TourOut,
)
from services import reports_service

router = APIRouter(prefix="/reports", tags=["reports"], dependencies=[Depends(get_current_user)])


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
    return reports_service.dashboard_stats(db)


@router.get("/clients-by-city", response_model=list[ClientBrief])
def clients_by_city(city: str, db: Session = Depends(get_db)):
    clients = reports_service.clients_by_city(db, city)
    return [ClientBrief.model_validate(c) for c in clients]


@router.get("/tours-by-start-date", response_model=list[TourOut])
def tours_by_start_date(start_date: date, db: Session = Depends(get_db)):
    return reports_service.tours_by_start_date(db, start_date)


@router.get("/hot-tours", response_model=list[TourOut])
def hot_tours(current_date: Optional[date] = None, db: Session = Depends(get_db)):
    return reports_service.hot_tours(db, current_date)


@router.get("/discount-losses", response_model=DiscountLossReport)
def discount_losses(db: Session = Depends(get_db)):
    return reports_service.discount_losses(db)


@router.get("/most-expensive-tour", response_model=Optional[TourOut])
def most_expensive_tour(current_date: Optional[date] = None, db: Session = Depends(get_db)):
    tour = reports_service.most_expensive_tour(db, current_date)
    if tour is None:
        raise HTTPException(status_code=404, detail="Нет доступных путёвок")
    return tour


@router.get("/most-popular-tours", response_model=list[PopularTour])
def most_popular_tours(limit: int = 10, db: Session = Depends(get_db)):
    return reports_service.most_popular_tours(db, limit)
