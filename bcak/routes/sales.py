"""Журнал продаж и оформление продажи (разделы 8.4, 4.2.6–4.2.7 ТЗ)."""
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from core.deps import get_current_user
from database.db import get_db
from database.models_DB import Sale, Tour
from models.schemas import SaleCreate, SaleOut
from services.sales_service import create_sale
from services.serializers import serialize_sale

router = APIRouter(prefix="/sales", tags=["sales"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=list[SaleOut])
def list_sales(
    db: Session = Depends(get_db),
    sale_date: Optional[date] = None,
    employee_name: Optional[str] = None,
    tour_id: Optional[int] = None,
    client_id: Optional[int] = None,
):
    query = db.query(Sale).options(joinedload(Sale.client), joinedload(Sale.tour))
    if sale_date:
        query = query.filter(Sale.sale_date == sale_date)
    if employee_name:
        query = query.filter(Sale.employee_name.ilike(f"%{employee_name.strip()}%"))
    if tour_id:
        query = query.filter(Sale.tour_id == tour_id)
    if client_id:
        query = query.filter(Sale.client_id == client_id)
    sales = query.order_by(Sale.sale_date.desc(), Sale.id.desc()).all()
    return [serialize_sale(s) for s in sales]


@router.post("", response_model=SaleOut, status_code=201)
def add_sale(payload: SaleCreate, db: Session = Depends(get_db)):
    sale = create_sale(db, payload)
    return serialize_sale(sale)


@router.get("/{sale_id}", response_model=SaleOut)
def get_sale(sale_id: int, db: Session = Depends(get_db)):
    sale = db.get(Sale, sale_id)
    if sale is None:
        raise HTTPException(status_code=404, detail="Продажа не найдена")
    return serialize_sale(sale)


@router.delete("/{sale_id}", status_code=204)
def delete_sale(sale_id: int, db: Session = Depends(get_db)):
    sale = db.get(Sale, sale_id)
    if sale is None:
        raise HTTPException(status_code=404, detail="Продажа не найдена")
    # возвращаем списанные путёвки обратно в наличие (отмена ошибочной продажи)
    # блокируем строку тура, чтобы возврат остатка не конфликтовал с продажами
    tour = (
        db.query(Tour).filter(Tour.id == sale.tour_id).with_for_update().first()
        if sale.tour_id
        else None
    )
    if tour is not None and sale.quantity:
        tour.available_count = (tour.available_count or 0) + sale.quantity
    db.delete(sale)
    db.commit()
    return None
