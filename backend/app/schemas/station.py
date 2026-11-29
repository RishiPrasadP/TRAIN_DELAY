from typing import Optional
from pydantic import BaseModel, Field

class StationBase(BaseModel):
    code: str = Field(..., min_length=2, max_length=10, description="Station junction code, e.g. MAS, MS, TBM, CGL")
    name: str = Field(..., min_length=2, max_length=100)
    division: Optional[str] = "MAS"
    zone: Optional[str] = "SR"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    platform_count: Optional[int] = 4

class StationCreate(StationBase):
    pass

class StationUpdate(BaseModel):
    name: Optional[str] = None
    division: Optional[str] = None
    zone: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    platform_count: Optional[int] = None

class StationOut(StationBase):
    id: int

    class Config:
        from_attributes = True
