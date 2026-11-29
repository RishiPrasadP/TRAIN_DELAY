from typing import List, Optional
from pydantic import BaseModel
from app.schemas.train import TrainOut
from app.schemas.station import StationOut

class RouteSearchQuery(BaseModel):
    origin: str
    destination: str

class RouteSearchResult(BaseModel):
    train: TrainOut
    origin_station: StationOut
    destination_station: StationOut
    departure_time: str
    arrival_time: str
    duration_approx: str
    total_stops: int
