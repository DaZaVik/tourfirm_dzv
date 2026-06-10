"""CRUD и поиск путёвок (разделы 8.3, 4.1.2–4.1.4 ТЗ)."""
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from core.deps import get_current_user
from database.db import get_db
from database.models_DB import Client, Sale, Tour
from models.schemas import (
    ClientBrief,
    TourCreate,
    TourDetail,
    TourOut,
    TourUpdate,
)
from services.serializers import serialize_sale

router = APIRouter(prefix="/tours", tags=["tours"])


@router.get("", response_model=list[TourOut])
def list_tours(
    db: Session = Depends(get_db),
    search: Optional[str] = None,
    city: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    tour_type: Optional[str] = None,
    services: Optional[str] = None,
    available_only: bool = False,
    hot_only: bool = False,
    sort_by: str = Query("start_date", pattern="^(price|start_date|popularity|available_count)$"),
    order: str = Query("asc", pattern="^(asc|desc)$"),
):
    query = db.query(Tour)

    if search:
        like = f"%{search.strip()}%"
        query = query.filter((Tour.title.ilike(like)) | (Tour.city.ilike(like)))
    if city:
        query = query.filter(Tour.city.ilike(f"%{city.strip()}%"))
    if start_date:
        query = query.filter(Tour.start_date >= start_date)
    if end_date:
        query = query.filter(Tour.end_date <= end_date)
    if min_price is not None:
        query = query.filter(Tour.price >= min_price)
    if max_price is not None:
        query = query.filter(Tour.price <= max_price)
    if tour_type:
        query = query.filter(Tour.tour_type.ilike(f"%{tour_type.strip()}%"))
    if services:
        query = query.filter(Tour.services.ilike(f"%{services.strip()}%"))
    if available_only:
        query = query.filter(Tour.available_count > 0)
    if hot_only:
        from datetime import timedelta

        today = date.today()
        query = (
            query.filter(Tour.start_date >= today)
            .filter(Tour.start_date <= today + timedelta(days=5))
            .filter(Tour.available_count > 0)
        )

    if sort_by == "popularity":
        pop = (
            db.query(Sale.tour_id, func.coalesce(func.sum(Sale.quantity), 0).label("p"))
            .group_by(Sale.tour_id)
            .subquery()
        )
        query = query.outerjoin(pop, Tour.id == pop.c.tour_id)
        col = func.coalesce(pop.c.p, 0)
    else:
        col = getattr(Tour, sort_by)

    query = query.order_by(col.desc() if order == "desc" else col.asc())
    return query.all()


@router.get("/search", response_model=list[TourOut])
def search_tours(
    db: Session = Depends(get_db),
    city: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    max_price: Optional[float] = None,
    services: Optional[str] = None,
    tour_type: Optional[str] = None,
):
    query = db.query(Tour)
    if city:
        query = query.filter(Tour.city.ilike(f"%{city.strip()}%"))
    if start_date:
        query = query.filter(Tour.start_date >= start_date)
    if end_date:
        query = query.filter(Tour.end_date <= end_date)
    if max_price is not None:
        query = query.filter(Tour.price <= max_price)
    if services:
        query = query.filter(Tour.services.ilike(f"%{services.strip()}%"))
    if tour_type:
        query = query.filter(Tour.tour_type.ilike(f"%{tour_type.strip()}%"))
    return query.order_by(Tour.start_date.asc()).all()


@router.get("/{tour_id}", response_model=TourOut)
def get_tour(tour_id: int, db: Session = Depends(get_db)):
    """Публичная карточка тура — только открытые поля (без клиентов и продаж)."""
    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Путёвка не найдена")
    return tour


@router.get("/{tour_id}/detail", response_model=TourDetail)
def get_tour_detail(
    tour_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    """Подробная карточка для CRM: добавляет клиентов и историю продаж (только для сотрудников)."""
    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Путёвка не найдена")

    detail = TourDetail.model_validate(tour)
    detail.clients = [ClientBrief.model_validate(c) for c in tour.clients]
    detail.sales = [serialize_sale(s) for s in tour.sales]
    return detail


@router.post("", response_model=TourOut, status_code=201)
def create_tour(payload: TourCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    tour = Tour(**payload.model_dump())
    db.add(tour)
    db.commit()
    db.refresh(tour)
    return tour


@router.put("/{tour_id}", response_model=TourOut)
def update_tour(
    tour_id: int,
    payload: TourUpdate,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Путёвка не найдена")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(tour, field, value)
    db.commit()
    db.refresh(tour)
    return tour


@router.delete("/{tour_id}", status_code=204)
def delete_tour(tour_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    tour = db.get(Tour, tour_id)
    if tour is None:
        raise HTTPException(status_code=404, detail="Путёвка не найдена")
    # отвязываем путёвку от клиентов, чтобы не нарушить внешний ключ
    db.query(Client).filter(Client.selected_tour_id == tour_id).update(
        {Client.selected_tour_id: None}
    )
    db.delete(tour)
    db.commit()
    return None
