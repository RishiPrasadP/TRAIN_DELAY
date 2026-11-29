import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.core.database import Base

class WeatherObservation(Base):
    __tablename__ = "weather_observations"

    id = Column(Integer, primary_key=True, index=True)
    station_id = Column(Integer, ForeignKey("stations.id", ondelete="CASCADE"), nullable=False, index=True)
    observation_time = Column(DateTime(timezone=True), nullable=False, index=True)
    temperature_c = Column(Float, default=28.0, nullable=False)
    rainfall_mm = Column(Float, default=0.0, nullable=False)
    humidity_pct = Column(Float, default=65.0, nullable=False)
    wind_speed_kmh = Column(Float, default=12.0, nullable=False)
    condition_text = Column(String(100), default="Clear / Normal", nullable=False)
    is_wet_rail = Column(Boolean, default=False, nullable=False)
    source_provider = Column(String(50), default="IMD_DEMO", nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)

    __table_args__ = (
        Index("idx_station_obs_time", "station_id", "observation_time"),
    )

    station = relationship("Station", back_populates="weather_observations")
