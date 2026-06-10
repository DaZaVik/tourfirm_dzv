"""Pydantic-схемы (контракт REST API) с валидацией по ТЗ (раздел 12)."""
from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, computed_field, field_validator, model_validator

HOT_TOUR_DAYS = 5  # путёвка «горящая», если стартует в ближайшие 5 дней


# --------------------------------------------------------------------------- #
#  Путёвки
# --------------------------------------------------------------------------- #
class TourBase(BaseModel):
    title: str = Field(..., min_length=1)
    city: str = Field(..., min_length=1)
    start_date: date
    end_date: date
    services: str = Field(..., min_length=1)
    price: float = Field(..., gt=0)
    available_count: int = Field(..., ge=0)
    image_url: Optional[str] = None
    tour_type: str = Field(..., min_length=1)
    description: Optional[str] = None

    @model_validator(mode="after")
    def _check_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("Дата окончания не может быть раньше даты начала")
        return self


class TourCreate(TourBase):
    pass


class TourUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1)
    city: Optional[str] = Field(None, min_length=1)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    services: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    available_count: Optional[int] = Field(None, ge=0)
    image_url: Optional[str] = None
    tour_type: Optional[str] = None
    description: Optional[str] = None

    @model_validator(mode="after")
    def _check_dates(self):
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValueError("Дата окончания не может быть раньше даты начала")
        return self


class TourBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    city: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    price: float
    available_count: Optional[int] = None
    image_url: Optional[str] = None
    tour_type: Optional[str] = None


class TourOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    city: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    services: Optional[str] = None
    price: float
    available_count: Optional[int] = None
    image_url: Optional[str] = None
    tour_type: Optional[str] = None
    description: Optional[str] = None
    created_at: Optional[datetime] = None

    @computed_field
    @property
    def duration_days(self) -> Optional[int]:
        if self.start_date and self.end_date:
            return (self.end_date - self.start_date).days
        return None

    @computed_field
    @property
    def is_hot(self) -> bool:
        if not self.start_date or not self.available_count:
            return False
        today = date.today()
        return today <= self.start_date <= today + timedelta(days=HOT_TOUR_DAYS)


class TourDetail(TourOut):
    """Подробная карточка путёвки для внутренней части."""
    clients: List["ClientBrief"] = []
    sales: List["SaleOut"] = []


# --------------------------------------------------------------------------- #
#  Клиенты
# --------------------------------------------------------------------------- #
class ClientBase(BaseModel):
    full_name: str = Field(..., min_length=1)
    phone: str = Field(..., min_length=1)
    passport_number: str = Field(..., min_length=1)
    discount: float = Field(0, ge=0, le=100)
    desired_city: Optional[str] = None
    desired_start_date: Optional[date] = None
    desired_end_date: Optional[date] = None
    desired_max_price: Optional[float] = Field(None, gt=0)

    @model_validator(mode="after")
    def _check_dates(self):
        if (
            self.desired_start_date
            and self.desired_end_date
            and self.desired_end_date < self.desired_start_date
        ):
            raise ValueError("Желаемая дата окончания не может быть раньше даты начала")
        return self


class ClientCreate(ClientBase):
    selected_tour_id: Optional[int] = None


class ClientUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1)
    phone: Optional[str] = Field(None, min_length=1)
    passport_number: Optional[str] = Field(None, min_length=1)
    discount: Optional[float] = Field(None, ge=0, le=100)
    desired_city: Optional[str] = None
    desired_start_date: Optional[date] = None
    desired_end_date: Optional[date] = None
    desired_max_price: Optional[float] = Field(None, gt=0)
    selected_tour_id: Optional[int] = None


class ClientBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    phone: Optional[str] = None
    desired_city: Optional[str] = None
    desired_start_date: Optional[date] = None
    desired_max_price: Optional[float] = None


class ClientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    phone: Optional[str] = None
    passport_number: Optional[str] = None
    discount: Optional[float] = None
    desired_city: Optional[str] = None
    desired_start_date: Optional[date] = None
    desired_end_date: Optional[date] = None
    desired_max_price: Optional[float] = None
    comment: Optional[str] = None
    selected_tour_id: Optional[int] = None
    created_at: Optional[datetime] = None
    selected_tour: Optional[TourBrief] = None


class ClientDetail(ClientOut):
    recommended_tours: List[TourBrief] = []
    sales: List["SaleOut"] = []


# --------------------------------------------------------------------------- #
#  Продажи
# --------------------------------------------------------------------------- #
class SaleCreate(BaseModel):
    employee_name: str = Field(..., min_length=1)
    client_id: Optional[int] = None
    tour_id: int
    quantity: int = Field(..., gt=0)
    sale_date: date


class SaleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_name: Optional[str] = None
    client_id: Optional[int] = None
    tour_id: Optional[int] = None
    quantity: Optional[int] = None
    sale_date: Optional[date] = None
    base_price: Optional[float] = None
    discount_amount: Optional[float] = None
    total_price: Optional[float] = None
    created_at: Optional[datetime] = None
    client_name: Optional[str] = None
    tour_title: Optional[str] = None


# --------------------------------------------------------------------------- #
#  Заявка с публичного сайта
# --------------------------------------------------------------------------- #
class RequestCreate(BaseModel):
    full_name: str = Field(..., min_length=1)
    phone: str = Field(..., min_length=1)
    passport_number: str = Field(..., min_length=1)
    desired_city: Optional[str] = None
    desired_start_date: Optional[date] = None
    desired_end_date: Optional[date] = None
    desired_max_price: Optional[float] = Field(None, gt=0)
    selected_tour_id: Optional[int] = None
    comment: Optional[str] = None


# --------------------------------------------------------------------------- #
#  Авторизация
# --------------------------------------------------------------------------- #
class LoginRequest(BaseModel):
    login: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    login: str
    role: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class EmployeeCreate(BaseModel):
    full_name: str = Field(..., min_length=1)
    login: str = Field(..., min_length=1)
    password: str = Field(..., min_length=3)
    role: str = "employee"


# --------------------------------------------------------------------------- #
#  Отчёты
# --------------------------------------------------------------------------- #
class DashboardStats(BaseModel):
    clients_count: int
    tours_count: int
    sales_count: int
    hot_tours_count: int
    total_revenue: float
    most_popular_tour: Optional[TourBrief] = None
    most_expensive_tour: Optional[TourBrief] = None


class PopularTour(BaseModel):
    tour_id: int
    title: str
    city: Optional[str] = None
    sales_count: int
    total_revenue: float


class DiscountLossItem(BaseModel):
    sale_id: int
    client_name: Optional[str] = None
    tour_title: Optional[str] = None
    discount: Optional[float] = None
    discount_amount: float


class DiscountLossReport(BaseModel):
    total_loss: float
    items: List[DiscountLossItem]


# Разрешаем forward-ссылки между моделями
TourDetail.model_rebuild()
ClientDetail.model_rebuild()
