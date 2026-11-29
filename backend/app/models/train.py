import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Train(Base):
    __tablename__ = "trains"

    id = Column(Integer, primary_key=True, index=True)
    train_number = Column(String(20), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False, index=True)
    train_type = Column(String(50), default="Superfast Express", nullable=False)
    priority = Column(String(50), default="STANDARD", nullable=False)
    origin_station_id = Column(Integer, ForeignKey("stations.id", ondelete="RESTRICT"), nullable=False)
    destination_station_id = Column(Integer, ForeignKey("stations.id", ondelete="RESTRICT"), nullable=False)
    distance_km = Column(Float, default=0.0, nullable=False)
    max_mps = Column(Integer, default=110, nullable=False)
    coaches_info = Column(String(100), default="16 Coaches (LHB)", nullable=False)
    loco_info = Column(String(100), default="WAP-7 RPM", nullable=False)
    route_name = Column(String(100), default="Mainline", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    origin_station = relationship("Station", foreign_keys=[origin_station_id], back_populates="origin_trains")
    destination_station = relationship("Station", foreign_keys=[destination_station_id], back_populates="destination_trains")
    schedules = relationship("Schedule", back_populates="train", cascade="all, delete-orphan", order_by="Schedule.stop_sequence")
    routes = relationship("TrainRoute", back_populates="train", cascade="all, delete-orphan")
    historical_delays = relationship("HistoricalDelay", back_populates="train", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="train", cascade="all, delete-orphan")
    alert_subscriptions = relationship("AlertSubscription", back_populates="train", cascade="all, delete-orphan")
