"""Публичная заявка с сайта (раздел 4.1.5 ТЗ) — создаёт клиента без авторизации.

Отдельный роутер, потому что /clients целиком закрыт авторизацией: посетитель
сайта не имеет токена, но должен иметь возможность оставить заявку. Скидку
публичная заявка не задаёт (её назначает только сотрудник в CRM).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.db import get_db
from database.models_DB import Client, Tour
from models.schemas import ClientOut, RequestCreate

router = APIRouter(prefix="/requests", tags=["requests"])


@router.post("", response_model=ClientOut, status_code=201)
def create_request(payload: RequestCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if data.get("selected_tour_id") and db.get(Tour, data["selected_tour_id"]) is None:
        raise HTTPException(status_code=400, detail="Выбранная путёвка не существует")
    # Публичная заявка: скидка всегда 0 — её вправе назначить только сотрудник.
    client = Client(discount=0, **data)
    db.add(client)
    db.commit()
    db.refresh(client)
    return client
