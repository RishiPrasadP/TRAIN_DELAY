import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    train_id = Column(Integer, ForeignKey("trains.id", ondelete="CASCADE"), nullable=False, index=True)
    origin_station_id = Column(Integer, ForeignKey("stations.id", ondelete="RESTRICT"), nullable=False)
    destination_station_id = Column(Integer, ForeignKey("stations.id", ondelete="RESTRICT"), nullable=False)
    current_station_id = Column(Integer, ForeignKey("stations.id", ondelete="SET NULL"), nullable=True)
    scheduled_time = Column(DateTime(timezone=True), nullable=True)
    predicted_arrival_delay_minutes = Column(Float, default=0.0, nullable=False)
    predicted_departure_delay_minutes = Column(Float, default=0.0, nullable=False)
    confidence_score = Column(Float, default=95.0, nullable=False)
    probability_on_time = Column(Float, default=80.0, nullable=False)
    probability_moderate = Column(Float, default=15.0, nullable=False)
    probability_severe = Column(Float, default=5.0, nullable=False)
    classification = Column(String(50), default="On-Time", nullable=False)
    model_version_id = Column(Integer, ForeignKey("prediction_model_versions.id", ondelete="SET NULL"), nullable=True)
    feature_contributions = Column(JSON, default=list, nullable=False)
    recommended_dispatch_action = Column(Text, default="Normal timetable velocity authorized.", nullable=False)
    is_synthetic_demo = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="predictions")
    train = relationship("Train", back_populates="predictions")
    origin_station = relationship("Station", foreign_keys=[origin_station_id])
    destination_station = relationship("Station", foreign_keys=[destination_station_id])
    current_station = relationship("Station", foreign_keys=[current_station_id])
    model_version = relationship("PredictionModelVersion", back_populates="predictions")
