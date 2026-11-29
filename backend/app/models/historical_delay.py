import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.core.database import Base

class HistoricalDelay(Base):
    __tablename__ = "historical_delays"

    id = Column(Integer, primary_key=True, index=True)
    train_id = Column(Integer, ForeignKey("trains.id", ondelete="CASCADE"), nullable=False, index=True)
    station_id = Column(Integer, ForeignKey("stations.id", ondelete="CASCADE"), nullable=False, index=True)
    scheduled_arrival = Column(DateTime(timezone=True), nullable=True)
    scheduled_departure = Column(DateTime(timezone=True), nullable=True)
    actual_arrival = Column(DateTime(timezone=True), nullable=True)
    actual_departure = Column(DateTime(timezone=True), nullable=True)
    arrival_delay_minutes = Column(Float, default=0.0, nullable=False)
    departure_delay_minutes = Column(Float, default=0.0, nullable=False)
    weather_condition = Column(String(50), default="Clear", nullable=False)
    delay_reason = Column(String(255), default="Normal Operation", nullable=False)
    source_type = Column(String(50), default="SYNTHETIC_DEMO", nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)

    __table_args__ = (
        Index("idx_train_station_date", "train_id", "station_id", "scheduled_departure"),
    )

    train = relationship("Train", back_populates="historical_delays")
    station = relationship("Station", back_populates="historical_delays")
