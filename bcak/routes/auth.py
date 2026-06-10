"""Авторизация сотрудников (раздел 8.1 ТЗ)."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.deps import get_current_user
from core.security import create_token, verify_password
from database.db import get_db
from database.models_DB import Employee
from models.schemas import LoginRequest, TokenResponse, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(Employee.login == payload.login).first()
    if employee is None or not verify_password(payload.password, employee.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный логин или пароль",
        )
    token = create_token(employee.id, employee.login, employee.role or "employee")
    return TokenResponse(access_token=token, user=UserOut.model_validate(employee))


@router.get("/me", response_model=UserOut)
def me(current=Depends(get_current_user), db: Session = Depends(get_db)):
    employee = db.get(Employee, current["sub"])
    if employee is None:
        raise HTTPException(status_code=404, detail="Сотрудник не найден")
    return UserOut.model_validate(employee)
