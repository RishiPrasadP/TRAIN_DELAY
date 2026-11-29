import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    train_id = Column(Integer, ForeignKey("trains.id", ondelete="CASCADE"), nullable=False, index=True)
    station_id = Column(Integer, ForeignKey("stations.id", ondelete="CASCADE"), nullable=False, index=True)
    stop_sequence = Column(Integer, nullable=False)
    scheduled_arrival = Column(String(10), nullable=False)  # HH:MM or "Source"
    scheduled_departure = Column(String(10), nullable=False)  # HH:MM or "Terminus"
    distance_from_source_km = Column(Float, default=0.0, nullable=False)
    platform_number = Column(String(10), default="1", nullable=False)
    day_offset = Column(Integer, default=0, nullable=False)
    stop_duration_minutes = Column(Integer, default=2, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    __table_args__ = (
        UniqueConstraint("train_id", "stop_sequence", name="uq_train_stop_sequence"),
        UniqueConstraint("train_id", "station_id", name="uq_train_station"),
    )

    train = relationship("Train", back_populates="schedules")
    station = relationship("Station", back_populates="schedules")
