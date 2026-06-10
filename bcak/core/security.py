"""Безопасность: хеширование паролей и подписанные токены авторизации.

Реализовано на стандартной библиотеке, чтобы не тянуть лишние зависимости
(passlib / python-jose). Для учебного проекта этого достаточно: пароли
хранятся в виде PBKDF2-хеша с солью, токен — это подписанный HMAC-ом JSON.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import time

# Секрет для подписи токенов. В реальном проекте — из переменных окружения.
SECRET_KEY = os.getenv("SECRET_KEY", "travel-crm-super-secret-key-change-me")
TOKEN_TTL_SECONDS = 60 * 60 * 12  # токен живёт 12 часов

_PBKDF2_ITERATIONS = 200_000


# --------------------------------------------------------------------------- #
#  Пароли
# --------------------------------------------------------------------------- #
def hash_password(password: str) -> str:
    """Возвращает строку вида ``salt$hash`` (оба в hex)."""
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, _PBKDF2_ITERATIONS)
    return f"{salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    """Проверяет пароль против сохранённого ``salt$hash``."""
    try:
        salt_hex, digest_hex = stored.split("$", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
    except (ValueError, AttributeError):
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, _PBKDF2_ITERATIONS)
    return hmac.compare_digest(digest, expected)


# --------------------------------------------------------------------------- #
#  Токены (компактный самоподписанный JWT-подобный токен)
# --------------------------------------------------------------------------- #
def _b64encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def _b64decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_token(employee_id: int, login: str, role: str) -> str:
    payload = {
        "sub": employee_id,
        "login": login,
        "role": role,
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
    }
    body = _b64encode(json.dumps(payload, separators=(",", ":")).encode())
    signature = hmac.new(SECRET_KEY.encode(), body.encode(), hashlib.sha256).digest()
    return f"{body}.{_b64encode(signature)}"


def decode_token(token: str) -> dict | None:
    """Возвращает payload, если токен валиден и не истёк, иначе ``None``."""
    try:
        body, sig = token.split(".", 1)
    except (ValueError, AttributeError):
        return None

    expected_sig = hmac.new(SECRET_KEY.encode(), body.encode(), hashlib.sha256).digest()
    try:
        signature = _b64decode(sig)
    except (ValueError, TypeError):
        # испорченная base64-подпись (binascii.Error — подкласс ValueError)
        return None
    if not hmac.compare_digest(signature, expected_sig):
        return None

    try:
        payload = json.loads(_b64decode(body))
    except (ValueError, json.JSONDecodeError):
        return None

    if payload.get("exp", 0) < int(time.time()):
        return None
    return payload
