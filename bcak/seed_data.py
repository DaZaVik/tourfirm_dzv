"""Наполнение базы демонстрационными данными.

Запуск из каталога ``bcak``:

    venv/Scripts/python.exe seed_data.py      # Windows
    python seed_data.py                        # если venv активирован

Скрипт очищает таблицы tours/clients/sales и заполняет их свежими данными.
Даты считаются относительно сегодняшнего дня, поэтому «горящие» путёвки и
отчёты всегда остаются актуальными. Сотрудники (admin/admin) сохраняются.
"""
from datetime import date, timedelta

from core.security import hash_password
from database.db import Base, SessionLocal, engine
from database.models_DB import Client, Employee, Sale, Tour
from models.schemas import SaleCreate
from services.sales_service import create_sale

TODAY = date.today()


def img(photo_id: str) -> str:
    return f"https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=900&q=70"


TOURS = [
    dict(
        title="Сочи: море и горы, 7 дней",
        city="Сочи",
        start_date=TODAY + timedelta(days=2),
        end_date=TODAY + timedelta(days=9),
        services="перелёт, питание (завтраки), трансфер, экскурсия в Красную Поляну",
        price=68000,
        available_count=6,
        image_url=img("photo-1507525428034-b723cf961d3e"),
        tour_type="пляжный",
        description="Неделя на побережье Чёрного моря: пляжный отдых, канатные дороги Красной Поляны и вечерний Сочи.",
    ),
    dict(
        title="Мальдивы: виллы над водой, 10 дней",
        city="Мальдивы",
        start_date=TODAY + timedelta(days=4),
        end_date=TODAY + timedelta(days=14),
        services="перелёт, всё включено, трансфер катером, дайвинг",
        price=295000,
        available_count=3,
        image_url=img("photo-1514282401047-d79a71a590e8"),
        tour_type="люкс",
        description="Бунгало над лазурной водой, белоснежные пляжи и лучший дайвинг Индийского океана.",
    ),
    dict(
        title="Турция: Анталья, всё включено, 8 дней",
        city="Анталья",
        start_date=TODAY + timedelta(days=3),
        end_date=TODAY + timedelta(days=11),
        services="перелёт, всё включено, трансфер, анимация",
        price=89000,
        available_count=12,
        image_url=img("photo-1570939274717-7eda259b50ed"),
        tour_type="пляжный",
        description="Классический отдых на Средиземном море: песчаные пляжи, аквапарки и системой «всё включено».",
    ),
    dict(
        title="ОАЭ: Дубай и пустыня, 6 дней",
        city="Дубай",
        start_date=TODAY + timedelta(days=5),
        end_date=TODAY + timedelta(days=11),
        services="перелёт, завтраки, сафари по пустыне, обзорная экскурсия",
        price=132000,
        available_count=8,
        image_url=img("photo-1512453979798-5ea266f8880c"),
        tour_type="экскурсионный",
        description="Небоскрёбы, фонтаны Бурдж-Халифа и джип-сафари по золотым барханам.",
    ),
    dict(
        title="Египет: Хургада, дайвинг, 9 дней",
        city="Хургада",
        start_date=TODAY + timedelta(days=1),
        end_date=TODAY + timedelta(days=10),
        services="перелёт, всё включено, трансфер, 2 морские экскурсии",
        price=78000,
        available_count=10,
        image_url=img("photo-1539768942893-daf53e448371"),
        tour_type="пляжный",
        description="Красное море, коралловые рифы и тёплое солнце круглый год.",
    ),
    dict(
        title="Италия: Рим и Венеция, 7 дней",
        city="Рим",
        start_date=TODAY + timedelta(days=18),
        end_date=TODAY + timedelta(days=25),
        services="перелёт, завтраки, экскурсии, трансфер между городами",
        price=156000,
        available_count=5,
        image_url=img("photo-1523906834658-6e24ef2386f9"),
        tour_type="экскурсионный",
        description="Колизей, Ватикан и романтические каналы Венеции за одну поездку.",
    ),
    dict(
        title="Таиланд: Пхукет, 12 дней",
        city="Пхукет",
        start_date=TODAY + timedelta(days=12),
        end_date=TODAY + timedelta(days=24),
        services="перелёт, завтраки, трансфер, экскурсия на острова Пхи-Пхи",
        price=142000,
        available_count=7,
        image_url=img("photo-1528181304800-259b08848526"),
        tour_type="пляжный",
        description="Тропические пляжи Андаманского моря, тайская кухня и острова Пхи-Пхи.",
    ),
    dict(
        title="Грузия: Тбилиси и Кахетия, 6 дней",
        city="Тбилиси",
        start_date=TODAY + timedelta(days=5),
        end_date=TODAY + timedelta(days=11),
        services="перелёт, завтраки, дегустация вин, экскурсии",
        price=64000,
        available_count=9,
        image_url=img("photo-1565008447742-97f6f38c985c"),
        tour_type="гастрономический",
        description="Старый Тбилиси, винные погреба Кахетии и грузинское гостеприимство.",
    ),
    dict(
        title="Алтай: активный тур, 8 дней",
        city="Горно-Алтайск",
        start_date=TODAY + timedelta(days=20),
        end_date=TODAY + timedelta(days=28),
        services="трансфер, проживание на турбазе, рафтинг, конные прогулки",
        price=72000,
        available_count=6,
        image_url=img("photo-1454496522488-7a8e488e8606"),
        tour_type="активный",
        description="Бирюзовая Катунь, горные тропы, рафтинг и чистейший воздух Алтая.",
    ),
    dict(
        title="Карелия: озёра и водопады, 5 дней",
        city="Петрозаводск",
        start_date=TODAY + timedelta(days=4),
        end_date=TODAY + timedelta(days=9),
        services="трансфер, завтраки, экскурсия в Кижи, водопад Кивач",
        price=46000,
        available_count=14,
        image_url=img("photo-1441974231531-c6227db76b6e"),
        tour_type="экскурсионный",
        description="Остров Кижи, северная природа, водопады и знаменитые карельские озёра.",
    ),
    dict(
        title="Франция: Париж, 6 дней",
        city="Париж",
        start_date=TODAY + timedelta(days=30),
        end_date=TODAY + timedelta(days=36),
        services="перелёт, завтраки, обзорная экскурсия, билеты в Лувр",
        price=168000,
        available_count=4,
        image_url=img("photo-1502602898657-3e91760cbb34"),
        tour_type="экскурсионный",
        description="Эйфелева башня, Лувр, Монмартр и атмосфера лучшего города для влюблённых.",
    ),
    dict(
        title="Бали: дзен и серфинг, 11 дней",
        city="Бали",
        start_date=TODAY + timedelta(days=15),
        end_date=TODAY + timedelta(days=26),
        services="перелёт, завтраки, трансфер, занятие серфингом, спа",
        price=178000,
        available_count=5,
        image_url=img("photo-1537996194471-e657df975ab4"),
        tour_type="пляжный",
        description="Рисовые террасы, храмы, океанские волны и спокойствие острова богов.",
    ),
    dict(
        title="Сочи: горящий уикенд, 4 дня",
        city="Сочи",
        start_date=TODAY + timedelta(days=1),
        end_date=TODAY + timedelta(days=5),
        services="перелёт, завтраки, трансфер",
        price=29000,
        available_count=4,
        image_url=img("photo-1571003123894-1f0594d2b5d9"),
        tour_type="пляжный",
        description="Короткий выезд к морю по горящей цене — успей собрать чемодан.",
    ),
    dict(
        title="Каппадокия: воздушные шары, 5 дней",
        city="Каппадокия",
        start_date=TODAY + timedelta(days=3),
        end_date=TODAY + timedelta(days=8),
        services="перелёт, завтраки, полёт на воздушном шаре, экскурсии",
        price=98000,
        available_count=6,
        image_url=img("photo-1605283176568-9b41fde3672e"),
        tour_type="экскурсионный",
        description="Рассветный полёт на воздушном шаре над сказочными скалами Каппадокии.",
    ),
]

CLIENTS = [
    dict(full_name="Иванов Иван Иванович", phone="+7 999 123-45-67", passport_number="4512 123456",
         discount=10, desired_city="Сочи", desired_max_price=80000,
         desired_start_date=TODAY + timedelta(days=2), desired_end_date=TODAY + timedelta(days=10)),
    dict(full_name="Петрова Анна Сергеевна", phone="+7 905 222-11-09", passport_number="4609 778812",
         discount=5, desired_city="Анталья", desired_max_price=100000,
         desired_start_date=TODAY + timedelta(days=3), desired_end_date=TODAY + timedelta(days=12)),
    dict(full_name="Смирнов Дмитрий Олегович", phone="+7 916 555-77-33", passport_number="4501 334411",
         discount=15, desired_city="Мальдивы", desired_max_price=320000,
         desired_start_date=TODAY + timedelta(days=4), desired_end_date=TODAY + timedelta(days=15)),
    dict(full_name="Кузнецова Мария Павловна", phone="+7 903 010-20-30", passport_number="4622 909090",
         discount=0, desired_city="Рим", desired_max_price=180000,
         desired_start_date=TODAY + timedelta(days=18), desired_end_date=TODAY + timedelta(days=26)),
    dict(full_name="Соколов Артём Викторович", phone="+7 999 444-55-66", passport_number="4533 121212",
         discount=10, desired_city="Дубай", desired_max_price=150000,
         desired_start_date=TODAY + timedelta(days=5), desired_end_date=TODAY + timedelta(days=12)),
    dict(full_name="Морозова Елена Андреевна", phone="+7 911 777-88-99", passport_number="4544 565656",
         discount=20, desired_city="Тбилиси", desired_max_price=70000,
         desired_start_date=TODAY + timedelta(days=5), desired_end_date=TODAY + timedelta(days=11)),
    dict(full_name="Волков Сергей Николаевич", phone="+7 925 333-22-11", passport_number="4555 343434",
         discount=5, desired_city="Пхукет", desired_max_price=160000,
         desired_start_date=TODAY + timedelta(days=12), desired_end_date=TODAY + timedelta(days=24)),
    dict(full_name="Новикова Ольга Дмитриевна", phone="+7 962 888-99-00", passport_number="4566 787878",
         discount=0, desired_city="Карелия", desired_max_price=60000,
         desired_start_date=TODAY + timedelta(days=4), desired_end_date=TODAY + timedelta(days=9)),
    dict(full_name="Захаркин Данила Романович", phone="+7 901 654-32-10", passport_number="4577 246810",
         discount=10, desired_city="Бали", desired_max_price=200000,
         desired_start_date=TODAY + timedelta(days=15), desired_end_date=TODAY + timedelta(days=26)),
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # --- сотрудники ---
        if db.query(Employee).filter(Employee.login == "admin").first() is None:
            db.add(Employee(full_name="Администратор", login="admin",
                            password_hash=hash_password("admin"), role="admin"))
        if db.query(Employee).filter(Employee.login == "manager").first() is None:
            db.add(Employee(full_name="Петров Пётр Петрович", login="manager",
                            password_hash=hash_password("manager"), role="employee"))
        db.commit()

        # --- очистка демо-данных ---
        db.query(Sale).delete()
        db.query(Client).update({Client.selected_tour_id: None})
        db.commit()
        db.query(Client).delete()
        db.query(Tour).delete()
        db.commit()

        # --- путёвки ---
        tour_objs = []
        for t in TOURS:
            obj = Tour(**t)
            db.add(obj)
            tour_objs.append(obj)
        db.commit()
        for o in tour_objs:
            db.refresh(o)

        title_to_id = {o.title: o.id for o in tour_objs}

        # --- клиенты (привяжем некоторым выбранную путёвку) ---
        client_objs = []
        city_to_tour = {}
        for o in tour_objs:
            city_to_tour.setdefault(o.city, o.id)
        for c in CLIENTS:
            data = dict(c)
            tour_id = city_to_tour.get(c["desired_city"])
            if tour_id:
                data["selected_tour_id"] = tour_id
            obj = Client(**data)
            db.add(obj)
            client_objs.append(obj)
        db.commit()
        for o in client_objs:
            db.refresh(o)

        # --- продажи (через сервис: считает скидку, списывает остаток) ---
        employees = ["Петров Пётр Петрович", "Администратор"]
        sales_plan = [
            ("Сочи: море и горы, 7 дней", 0, 2, 6),
            ("Турция: Анталья, всё включено, 8 дней", 1, 2, 5),
            ("Мальдивы: виллы над водой, 10 дней", 2, 1, 8),
            ("Египет: Хургада, дайвинг, 9 дней", 4, 3, 4),
            ("Грузия: Тбилиси и Кахетия, 6 дней", 5, 2, 7),
            ("Сочи: море и горы, 7 дней", 4, 1, 3),
            ("ОАЭ: Дубай и пустыня, 6 дней", 4, 1, 9),
            ("Турция: Анталья, всё включено, 8 дней", 0, 1, 1),
            ("Карелия: озёра и водопады, 5 дней", 7, 2, 12),
            ("Таиланд: Пхукет, 12 дней", 6, 1, 6),
            ("Сочи: горящий уикенд, 4 дня", 0, 1, 2),
            ("Египет: Хургада, дайвинг, 9 дней", 1, 2, 8),
        ]
        for i, (tour_title, client_idx, qty, days_ago) in enumerate(sales_plan):
            payload = SaleCreate(
                employee_name=employees[i % len(employees)],
                client_id=client_objs[client_idx].id,
                tour_id=title_to_id[tour_title],
                quantity=qty,
                sale_date=TODAY - timedelta(days=days_ago),
            )
            create_sale(db, payload)

        print("Сидинг завершён:")
        print(f"  путёвок:  {db.query(Tour).count()}")
        print(f"  клиентов: {db.query(Client).count()}")
        print(f"  продаж:   {db.query(Sale).count()}")
        print(f"  сотрудников: {db.query(Employee).count()}")
        print("Учётные записи: admin/admin (админ), manager/manager (сотрудник)")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
