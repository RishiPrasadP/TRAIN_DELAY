import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.orm import relationship
from app.core.database import Base

class Station(Base):
    __tablename__ = "stations"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False, index=True)
    division = Column(String(50), default="MAS", nullable=False)
    zone = Column(String(50), default="SR", nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    platform_count = Column(Integer, default=4, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    schedules = relationship("Schedule", back_populates="station", cascade="all, delete-orphan")
    origin_trains = relationship("Train", foreign_keys="Train.origin_station_id", back_populates="origin_station")
    destination_trains = relationship("Train", foreign_keys="Train.destination_station_id", back_populates="destination_station")
    weather_observations = relationship("WeatherObservation", back_populates="station", cascade="all, delete-orphan")
    historical_delays = relationship("HistoricalDelay", back_populates="station", cascade="all, delete-orphan")
