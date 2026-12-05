from typing import Optional, List
from pydantic import BaseModel, Field
from app.schemas.station import StationOut

class TrainBase(BaseModel):
    train_number: str = Field(..., min_length=3, max_length=20)
    name: str = Field(..., min_length=2, max_length=100)
    train_type: Optional[str] = "Superfast Express"
    priority: Optional[str] = "STANDARD"
    origin_station_id: int
    destination_station_id: int
    distance_km: Optional[float] = 0.0
    max_mps: Optional[int] = 110
    coaches_info: Optional[str] = "16 Coaches (LHB)"
    loco_info: Optional[str] = "WAP-7 RPM"
    route_name: Optional[str] = "Mainline"
    is_active: Optional[bool] = True

class TrainCreate(TrainBase):
    pass

class TrainUpdate(BaseModel):
    name: Optional[str] = None
    train_type: Optional[str] = None
    priority: Optional[str] = None
    origin_station_id: Optional[int] = None
    destination_station_id: Optional[int] = None
    distance_km: Optional[float] = None
    max_mps: Optional[int] = None
    coaches_info: Optional[str] = None
    loco_info: Optional[str] = None
    route_name: Optional[str] = None
    is_active: Optional[bool] = None

class ScheduleItemOut(BaseModel):
    id: int
    station_id: int
    station_code: str
    station_name: str
    stop_sequence: int
    scheduled_arrival: str
    scheduled_departure: str
    actual_departure: Optional[str] = None
    delay_minutes: Optional[float] = 0.0
    distance_from_source_km: float
    platform_number: str
    status: str = "Upcoming"  # Passed, Current, Upcoming
    stop_duration_minutes: int

class TrainOut(TrainBase):
    id: int
    origin_station: Optional[StationOut] = None
    destination_station: Optional[StationOut] = None
    latest_delay_minutes: Optional[float] = 0.0
    latest_status: Optional[str] = "On-Time"

    class Config:
        from_attributes = True

class TrainDetailOut(TrainOut):
    current_location: Optional[dict] = None
    delay_minutes: float = 0.0
    delay_variance: str = "0 min"
    status: str = "On-Time"
    speed: int = 0
    stops: List[ScheduleItemOut] = []
    bottlenecks: List[dict] = []
    shap_factors: List[dict] = []
