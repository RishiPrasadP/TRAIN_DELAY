from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.route import RouteSearchResult
from app.services.train_service import train_service

router = APIRouter(prefix="/routes", tags=["Routes & Network Search"])

@router.get("/search", response_model=List[RouteSearchResult], summary="Search trains between two stations")
def search_routes(
    origin: str = Query(..., description="Origin station code (e.g. MS, MAS)"),
    destination: str = Query(..., description="Destination station code (e.g. MDU, TBM, CGL)"),
    db: Session = Depends(get_db)
):
    """Find all scheduled train services connecting an origin and destination station."""
    return train_service.search_routes(db, origin, destination)

