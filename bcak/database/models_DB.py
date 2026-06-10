from sqlalchemy import Column, Integer, String, Numeric, Text, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database.db import Base


class Tour(Base):
    __tablename__ = "tours"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    city = Column(String, nullable=False)
    start_date = Column(Date)
    end_date = Column(Date)
    services = Column(Text)
    price = Column(Numeric(10, 2), nullable=False)
    available_count = Column(Integer, default=0)
    image_url = Column(Text)
    tour_type = Column(String)
    description = Column(Text)
    created_at = Column(DateTime, server_default=func.now())

    # Клиенты, выбравшие эту путёвку
    clients = relationship(
        "Client",
        back_populates="selected_tour",
        foreign_keys="Client.selected_tour_id",
    )
    sales = relationship("Sale", back_populates="tour")


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    phone = Column(String)
    passport_number = Column(String)
    discount = Column(Numeric(5, 2), default=0)
    desired_city = Column(String)
    desired_start_date = Column(Date)
    desired_end_date = Column(Date)
    desired_max_price = Column(Numeric(10, 2))
    comment = Column(Text)  # пожелание из публичной заявки
    selected_tour_id = Column(Integer, ForeignKey("tours.id", ondelete="SET NULL"))
    created_at = Column(DateTime, server_default=func.now())

    selected_tour = relationship(
        "Tour",
        back_populates="clients",
        foreign_keys=[selected_tour_id],
    )
    sales = relationship("Sale", back_populates="client")


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    employee_name = Column(String)
    client_id = Column(Integer, ForeignKey("clients.id", ondelete="SET NULL"))
    tour_id = Column(Integer, ForeignKey("tours.id", ondelete="SET NULL"))
    quantity = Column(Integer)
    sale_date = Column(Date)
    base_price = Column(Numeric(10, 2))
    discount_amount = Column(Numeric(10, 2))
    total_price = Column(Numeric(10, 2))
    created_at = Column(DateTime, server_default=func.now())

    client = relationship("Client", back_populates="sales")
    tour = relationship("Tour", back_populates="sales")


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    login = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="employee")
    created_at = Column(DateTime, server_default=func.now())
