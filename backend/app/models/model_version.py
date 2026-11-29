import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class PredictionModelVersion(Base):
    __tablename__ = "prediction_model_versions"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(100), nullable=False)
    target_type = Column(String(50), default="both", nullable=False)  # arrival, departure, both
    algorithm = Column(String(50), default="Ensemble", nullable=False)  # RandomForest, XGBoost, Ensemble
    version = Column(String(50), unique=True, index=True, nullable=False)
    artifact_path = Column(String(255), nullable=False)
    metrics = Column(JSON, default=dict, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    trained_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.datetime.utcnow, nullable=False)

    predictions = relationship("Prediction", back_populates="model_version")
