"""CRUD клиентов, подбор и привязка путёвок (разделы 8.2, 4.2.3–4.2.4 ТЗ)."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from core.deps import get_current_user
from database.db import get_db
from database.models_DB import Client, Tour
from models.schemas import (
    ClientCreate,
    ClientDetail,
    ClientOut,
    ClientUpdate,
    TourBrief,
)
from services.recommendations_service import recommend_tours
from services.serializers import serialize_sale

router = APIRouter(prefix="/clients", tags=["clients"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=list[ClientOut])
def list_clients(
    db: Session = Depends(get_db),
    search: Optional[str] = None,
    city: Optional[str] = None,
    page: int = 1,
    limit: int = 100,
):
    query = db.query(Client)
    if search:
        like = f"%{search.strip()}%"
        query = query.filter(
            (Client.full_name.ilike(like))
            | (Client.phone.ilike(like))
            | (Client.passport_number.ilike(like))
        )
    if city:
        query = query.filter(Client.desired_city.ilike(f"%{city.strip()}%"))

    page = max(page, 1)
    limit = max(min(limit, 500), 1)
    query = query.order_by(Client.created_at.desc(), Client.id.desc())
    return query.offset((page - 1) * limit).limit(limit).all()


@router.get("/{client_id}", response_model=ClientDetail)
def get_client(client_id: int, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Клиент не найден")

    detail = ClientDetail.model_validate(client)
    detail.recommended_tours = [TourBrief.model_validate(t) for t in recommend_tours(db, client)]
    detail.sales = [serialize_sale(s) for s in client.sales]
    return detail


@router.get("/{client_id}/recommended-tours", response_model=list[TourBrief])
def recommended_tours(client_id: int, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    return [TourBrief.model_validate(t) for t in recommend_tours(db, client)]


@router.post("", response_model=ClientOut, status_code=201)
def create_client(payload: ClientCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if data.get("selected_tour_id") and db.get(Tour, data["selected_tour_id"]) is None:
        raise HTTPException(status_code=400, detail="Выбранная путёвка не существует")
    client = Client(**data)
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


@router.put("/{client_id}", response_model=ClientOut)
def update_client(client_id: int, payload: ClientUpdate, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(client, field, value)
    db.commit()
    db.refresh(client)
    return client


@router.delete("/{client_id}", status_code=204)
def delete_client(client_id: int, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    db.delete(client)
    db.commit()
    return None


@router.put("/{client_id}/assign-tour/{tour_id}", response_model=ClientOut)
def assign_tour(client_id: int, tour_id: int, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    if db.get(Tour, tour_id) is None:
        raise HTTPException(status_code=404, detail="Путёвка не найдена")
    client.selected_tour_id = tour_id
    db.commit()
    db.refresh(client)
    return client


@router.delete("/{client_id}/tour", response_model=ClientOut)
def remove_tour(client_id: int, db: Session = Depends(get_db)):
    client = db.get(Client, client_id)
    if client is None:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    client.selected_tour_id = None
    db.commit()
    db.refresh(client)
    return client
