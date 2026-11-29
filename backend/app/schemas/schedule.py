from typing import Optional
from pydantic import BaseModel, Field

class ScheduleBase(BaseModel):
    train_id: int
    station_id: int
    stop_sequence: int = Field(..., ge=1)
    scheduled_arrival: str = Field(..., max_length=10)
    scheduled_departure: str = Field(..., max_length=10)
    distance_from_source_km: Optional[float] = 0.0
    platform_number: Optional[str] = "1"
    day_offset: Optional[int] = 0
    stop_duration_minutes: Optional[int] = 2

class ScheduleCreate(ScheduleBase):
    pass

class ScheduleUpdate(BaseModel):
    scheduled_arrival: Optional[str] = None
    scheduled_departure: Optional[str] = None
    distance_from_source_km: Optional[float] = None
    platform_number: Optional[str] = None
    day_offset: Optional[int] = None
    stop_duration_minutes: Optional[int] = None

class ScheduleOut(ScheduleBase):
    id: int

    class Config:
        from_attributes = True
