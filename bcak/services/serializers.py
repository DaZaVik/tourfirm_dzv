"""Помощники сериализации ORM-объектов в схемы ответа."""
from database.models_DB import Sale
from models.schemas import SaleOut


def serialize_sale(sale: Sale) -> SaleOut:
    """Добавляет к продаже читаемые имена клиента и путёвки."""
    return SaleOut(
        id=sale.id,
        employee_name=sale.employee_name,
        client_id=sale.client_id,
        tour_id=sale.tour_id,
        quantity=sale.quantity,
        sale_date=sale.sale_date,
        base_price=float(sale.base_price) if sale.base_price is not None else None,
        discount_amount=float(sale.discount_amount) if sale.discount_amount is not None else None,
        total_price=float(sale.total_price) if sale.total_price is not None else None,
        created_at=sale.created_at,
        client_name=sale.client.full_name if sale.client else None,
        tour_title=sale.tour.title if sale.tour else None,
    )
