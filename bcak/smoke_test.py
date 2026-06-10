"""Смоук-тест REST API: проверяет ключевые сценарии из ТЗ."""
import json
import urllib.error
import urllib.parse
import urllib.request

BASE = "http://127.0.0.1:8000"
ok, fail = 0, 0


def call(method, path, body=None, token=None, expect=200):
    global ok, fail
    url = BASE + urllib.parse.quote(path, safe="/?&=:")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    if data is not None:
        req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req) as r:
            status = r.status
            payload = r.read().decode()
    except urllib.error.HTTPError as e:
        status = e.code
        payload = e.read().decode()
    parsed = json.loads(payload) if payload else None
    mark = "OK " if status == expect else "ERR"
    if status == expect:
        ok += 1
    else:
        fail += 1
    print(f"  [{mark}] {method} {path} -> {status} (expected {expect})")
    if status != expect:
        print(f"        body: {payload[:300]}")
    return parsed


print("== Публичные эндпоинты ==")
call("GET", "/")
tours = call("GET", "/tours")
print(f"        путёвок получено: {len(tours)}")
call("GET", "/popular")
call("GET", "/tours?city=Сочи&sort_by=price&order=desc")
call("GET", "/tours?hot_only=true")
call("GET", "/tours/search?city=Анталья&max_price=100000")
first_id = tours[0]["id"]
detail = call("GET", f"/tours/{first_id}")
print(f"        путёвка #{first_id}: is_hot={detail.get('is_hot')}, duration={detail.get('duration_days')}")

print("== Защита без токена (ожидаем 401) ==")
call("GET", "/clients", expect=401)
call("GET", "/reports/dashboard", expect=401)

print("== Авторизация ==")
call("POST", "/auth/login", {"login": "admin", "password": "wrong"}, expect=401)
auth = call("POST", "/auth/login", {"login": "admin", "password": "admin"})
token = auth["access_token"]
print(f"        token получен: {token[:24]}...  user={auth['user']['full_name']}")
call("GET", "/auth/me", token=token)

print("== Клиенты (с токеном) ==")
clients = call("GET", "/clients", token=token)
print(f"        клиентов: {len(clients)}")
call("GET", "/clients?city=Сочи", token=token)
new_client = call("POST", "/clients", {
    "full_name": "Тестов Тест Тестович", "phone": "+7 900 000-00-00",
    "passport_number": "0000 000000", "discount": 10, "desired_city": "Сочи",
    "desired_max_price": 80000,
}, token=token, expect=201)
cid = new_client["id"]
cdetail = call("GET", f"/clients/{cid}", token=token)
print(f"        рекомендаций для клиента: {len(cdetail['recommended_tours'])}")
call("GET", f"/clients/{cid}/recommended-tours", token=token)
call("PUT", f"/clients/{cid}", {"discount": 15}, token=token)
call("PUT", f"/clients/{cid}/assign-tour/{first_id}", token=token)
call("DELETE", f"/clients/{cid}/tour", token=token)

print("== Валидация (ожидаем 422) ==")
call("POST", "/clients", {"full_name": "X", "phone": "y", "passport_number": "z", "discount": 150}, token=token, expect=422)

print("== Путёвки CRUD (с токеном) ==")
new_tour = call("POST", "/tours", {
    "title": "Тестовый тур", "city": "Тестбург",
    "start_date": "2027-01-01", "end_date": "2027-01-08",
    "services": "тест", "price": 50000, "available_count": 5,
    "tour_type": "тест", "description": "тест",
}, token=token, expect=201)
tid = new_tour["id"]
call("PUT", f"/tours/{tid}", {"price": 55000}, token=token)

print("== Продажа ==")
before = call("GET", f"/tours/{first_id}", token=token)
avail_before = before["available_count"]
sale = call("POST", "/sales", {
    "employee_name": "Петров Пётр Петрович", "client_id": cid,
    "tour_id": first_id, "quantity": 2, "sale_date": "2026-06-01",
}, token=token, expect=201)
print(f"        продажа: base={sale['base_price']} discount={sale['discount_amount']} total={sale['total_price']}")
after = call("GET", f"/tours/{first_id}", token=token)
print(f"        остаток было/стало: {avail_before} -> {after['available_count']}")
assert after["available_count"] == avail_before - 2, "Остаток не уменьшился!"
# продажа сверх остатка -> 400
call("POST", "/sales", {
    "employee_name": "X", "tour_id": first_id, "quantity": 99999, "sale_date": "2026-06-01",
}, token=token, expect=400)

print("== Журнал продаж ==")
sales = call("GET", "/sales", token=token)
print(f"        записей в журнале: {len(sales)}")
call("DELETE", f"/sales/{sale['id']}", token=token, expect=204)

print("== Отчёты ==")
call("GET", "/reports/dashboard", token=token)
call("GET", "/reports/clients-by-city?city=Сочи", token=token)
call("GET", "/reports/tours-by-start-date?start_date=" + tours[0]["start_date"], token=token)
call("GET", "/reports/hot-tours", token=token)
losses = call("GET", "/reports/discount-losses", token=token)
print(f"        потери из-за скидок: {losses['total_loss']} (записей {len(losses['items'])})")
call("GET", "/reports/most-expensive-tour", token=token)
pop = call("GET", "/reports/most-popular-tours", token=token)
print(f"        популярных путёвок: {len(pop)}")

print("== Уборка ==")
call("DELETE", f"/tours/{tid}", token=token, expect=204)
call("DELETE", f"/clients/{cid}", token=token, expect=204)

print(f"\nИТОГО: ok={ok}, fail={fail}")
