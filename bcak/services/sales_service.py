"""Бизнес-логика оформления продажи (раздел 4.2.6 ТЗ)."""
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy.orm import Session

from database.models_DB import Client, Sale, Tour
from models.schemas import SaleCreate


def create_sale(db: Session, payload: SaleCreate) -> Sale:
    """Оформляет продажу с проверками, расчётом скидки и списанием остатка."""
    # SELECT ... FOR UPDATE: блокируем строку тура до коммита, чтобы две
    # одновременные продажи не списали один и тот же остаток (анти-оверселл, §5.4).
    tour = (
        db.query(Tour)
        .filter(Tour.id == payload.tour_id)
        .with_for_update()
        .first()
    )
    if tour is None:
        raise HTTPException(status_code=404, detail="Путёвка не найдена")

    available = tour.available_count or 0
    if payload.quantity > available:
        raise HTTPException(
            status_code=400,
            detail=f"Недостаточно путёвок в наличии: доступно {available}, запрошено {payload.quantity}",
        )

    client = None
    discount = Decimal("0")
    if payload.client_id is not None:
        client = db.get(Client, payload.client_id)
        if client is None:
            raise HTTPException(status_code=404, detail="Клиент не найден")
        discount = Decimal(str(client.discount or 0))

    # Расчёт по формулам из ТЗ
    price = Decimal(str(tour.price))
    quantity = Decimal(payload.quantity)
    base_price = price * quantity
    discount_amount = (base_price * discount / Decimal("100")).quantize(Decimal("0.01"))
    total_price = base_price - discount_amount

    sale = Sale(
        employee_name=payload.employee_name,
        client_id=payload.client_id,
        tour_id=payload.tour_id,
        quantity=payload.quantity,
        sale_date=payload.sale_date,
        base_price=base_price,
        discount_amount=discount_amount,
        total_price=total_price,
    )
    db.add(sale)

    # Списываем остаток путёвок
    tour.available_count = available - payload.quantity

    # При необходимости привязываем путёвку к клиенту
    if client is not None and not client.selected_tour_id:
        client.selected_tour_id = tour.id

    db.commit()
    db.refresh(sale)
    return sale
