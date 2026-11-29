from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class MLPredictRequest(BaseModel):
    train_number: str = Field(..., description="Indian Railways train number (e.g. '12637')")
    station_code: str = Field(..., description="Station junction code (e.g. 'TBM', 'CGL', 'MS')")
    scheduled_arrival: Optional[str] = Field(None, description="Scheduled arrival timestamp in ISO or HH:MM format")
    station_sequence: Optional[int] = Field(2, ge=1, description="Stop sequence on route")
    previous_station_delay_minutes: Optional[float] = Field(0.0, description="Observed delay at preceding station")
    temperature_c: Optional[float] = Field(28.0, description="Ambient temperature in Celsius")
    precipitation_mm: Optional[float] = Field(0.0, ge=0.0, description="Hourly rainfall in mm")
    relative_humidity: Optional[float] = Field(65.0, ge=0.0, le=100.0, description="Relative humidity %")
    wind_speed_kmh: Optional[float] = Field(12.0, ge=0.0, description="Surface wind speed in km/h")
    signal_hold: Optional[bool] = Field(False, description="Whether signal aspect hold is reported in section")
    prediction_timestamp: Optional[str] = Field(None, description="Inference request timestamp")

class MLHealthOut(BaseModel):
    status: str
    models_loaded: bool
    regression_model: str
    classification_model: str
    inference_latency_avg: str
    timestamp: str

class MLModelsOut(BaseModel):
    project: str
    export_timestamp: str
    regression: Dict[str, Any]
    classification: Dict[str, Any]
    disclaimer: str

class MLPredictDelayOut(BaseModel):
    train_number: str
    station_code: str
    predicted_delay_minutes: float
    confidence_score: float
    model_version: str
    prediction_timestamp: str
    data_availability: Dict[str, bool]
    feature_contributions: List[Dict[str, Any]]

class MLPredictStatusOut(BaseModel):
    train_number: str
    station_code: str
    is_delayed: int
    status_label: str
    delay_probability: float
    confidence_score: float
    model_version: str
    prediction_timestamp: str
    data_availability: Dict[str, bool]

class MLPredictBothOut(BaseModel):
    train_number: str
    station_code: str
    predicted_delay_minutes: float
    is_delayed: int
    status_label: str
    delay_probability: float
    confidence_score: float
    model_version: str
    prediction_timestamp: str
    feature_contributions: List[Dict[str, Any]]
    recommended_dispatch_action: str
    data_availability: Dict[str, bool]
