from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.station import StationOut, StationCreate
from app.repositories.station_repo import station_repo
from app.api.deps import get_current_active_admin
from app.models.user import User

router = APIRouter(prefix="/stations", tags=["Stations & Corridor Nodes"])

@router.get("", response_model=List[StationOut], summary="List all stations with optional division filter")
def list_stations(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    search: Optional[str] = Query(None, description="Search by station code or name"),
    division: Optional[str] = Query(None, description="Filter by railway division (e.g. MAS)"),
    zone: Optional[str] = Query(None, description="Filter by railway zone (e.g. SR)"),
    db: Session = Depends(get_db)
):
    """List all railway stations and junction hubs across the corridor."""
    return station_repo.get_multi(
        db,
        skip=skip,
        limit=limit,
        search=search,
        division=division,
        zone=zone
    )

@router.post("", response_model=StationOut, status_code=status.HTTP_201_CREATED, summary="Create a new station (Admin only)")
def create_station(
    station_in: StationCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin-only endpoint to register a new railway station."""
    existing = station_repo.get_by_code(db, station_in.code)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Station with code '{station_in.code.upper()}' already exists."
        )
    return station_repo.create(db, station_in)

