from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class PredictionRequest(BaseModel):
    train_number: str = Field(..., description="Train number, e.g. 12637 or 20607")
    origin_station_code: Optional[str] = "MS"
    destination_station_code: Optional[str] = "MDU"
    current_station_code: Optional[str] = "TBM"
    weather: Optional[str] = "Clear"
    signal_hold: Optional[bool] = False
    prior_delay_minutes: Optional[float] = 0.0
    time_slot: Optional[str] = "Peak"
    target: Optional[str] = "both"  # arrival, departure, both

class ProbabilityDistribution(BaseModel):
    on_time: float
    moderate: float
    severe: float

class FeatureContribution(BaseModel):
    feature: str
    impact: float
    direction: str
    unit: str

class ModelMetadata(BaseModel):
    algorithm: str
    version: str
    target: str
    is_synthetic_demo: bool
    disclaimer: str

class PredictionOut(BaseModel):
    id: Optional[int] = None
    train_number: str
    train_name: str
    arrival_delay_minutes: float
    departure_delay_minutes: float
    delay_variance: str
    confidence_score: float
    classification: str
    probability_distribution: ProbabilityDistribution
    feature_contributions: List[FeatureContribution]
    recommended_dispatch_action: str
    model_metadata: ModelMetadata
    is_synthetic_demo: bool = True
    timestamp: str

    class Config:
        from_attributes = True

class PredictionHistoryItem(BaseModel):
    id: int
    train_number: str
    train_name: str
    predicted_arrival_delay_minutes: float
    predicted_departure_delay_minutes: float
    classification: str
    confidence_score: float
    recommended_dispatch_action: str
    is_synthetic_demo: bool
    created_at: datetime

    class Config:
        from_attributes = True
