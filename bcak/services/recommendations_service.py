"""Подбор путёвок под пожелания клиента."""
from datetime import date

from sqlalchemy import or_
from sqlalchemy.orm import Session

from database.models_DB import Client, Tour


def recommend_tours(db: Session, client: Client, limit: int = 12) -> list[Tour]:
    """Возвращает путёвки, подходящие под пожелания клиента.

    Критерии (мягкие — применяются только заполненные пожелания):
    - есть в наличии (available_count > 0);
    - город совпадает с желаемым (если указан);
    - цена не превышает желаемую максимальную (если указана);
    - дата начала ещё не прошла.
    Результат отсортирован по релевантности: сначала совпадение по городу
    и бюджету, затем по возрастанию цены.
    """
    query = db.query(Tour).filter((Tour.available_count.isnot(None)) & (Tour.available_count > 0))

    if client.desired_city:
        query = query.filter(Tour.city.ilike(f"%{client.desired_city.strip()}%"))

    if client.desired_max_price:
        query = query.filter(Tour.price <= client.desired_max_price)

    # путёвки, дата начала которых ещё не прошла
    query = query.filter(or_(Tour.start_date.is_(None), Tour.start_date >= date.today()))

    # исключаем уже выбранную путёвку — показываем альтернативы
    if client.selected_tour_id:
        query = query.filter(Tour.id != client.selected_tour_id)

    tours = query.order_by(Tour.price.asc()).limit(limit).all()

    # запасной вариант: если по строгим критериям ничего не нашлось —
    # покажем доступные путёвки в желаемом городе без учёта бюджета
    if not tours and client.desired_city:
        fallback = (
            db.query(Tour)
            .filter(Tour.available_count > 0)
            .filter(Tour.city.ilike(f"%{client.desired_city.strip()}%"))
            .filter(or_(Tour.start_date.is_(None), Tour.start_date >= date.today()))
        )
        # не рекомендуем уже выбранную клиентом путёвку
        if client.selected_tour_id:
            fallback = fallback.filter(Tour.id != client.selected_tour_id)
        tours = fallback.order_by(Tour.price.asc()).limit(limit).all()

    return tours
