from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.train import TrainOut, TrainDetailOut, TrainCreate, TrainUpdate
from app.repositories.train_repo import train_repo
from app.repositories.station_repo import station_repo
from app.services.train_service import train_service
from app.models.prediction import Prediction
from app.models.historical_delay import HistoricalDelay
from app.api.deps import get_current_active_admin
from app.models.user import User

router = APIRouter(prefix="/trains", tags=["Trains & Telemetry"])

@router.get("", response_model=List[TrainOut], summary="List all monitored trains with optional filters")
def list_trains(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    search: Optional[str] = Query(None, description="Search by train number or name"),
    station: Optional[str] = Query(None, description="Filter by station junction code (e.g. MAS, MS, TBM, CGL)"),
    status: Optional[str] = Query(None, description="Filter by delay status (On-Time, Delayed, Severely Delayed)"),
    type: Optional[str] = Query(None, description="Filter by train type (Superfast Express, Vande Bharat, Suburban EMU, Mail / Express)"),
    db: Session = Depends(get_db)
):
    """Retrieve all trains matching search and filtering parameters with pagination."""
    station_id = None
    if station and station != "All":
        stn = station_repo.get_by_code(db, station)
        if stn:
            station_id = stn.id
    trains = train_repo.get_multi(
        db,
        skip=skip,
        limit=limit,
        search=search,
        train_type=type,
        station_id=station_id
    )
    enriched: List[TrainOut] = []
    for t in trains:
        latest_pred = (
            db.query(Prediction)
            .filter(Prediction.train_id == t.id)
            .order_by(Prediction.created_at.desc())
            .first()
        )
        latest_hist = None if latest_pred else (
            db.query(HistoricalDelay)
            .filter(HistoricalDelay.train_id == t.id)
            .order_by(HistoricalDelay.created_at.desc())
            .first()
        )
        if latest_pred is not None:
            delay = round(float(latest_pred.predicted_arrival_delay_minutes), 1)
        elif latest_hist is not None:
            delay = round(float(latest_hist.arrival_delay_minutes), 1)
        else:
            delay = 0.0

        t_status = "Severely Delayed" if delay > 15 else ("Delayed" if delay > 2 else "On-Time")
        if status and status != "All" and t_status != status:
            continue

        item = TrainOut.model_validate(t)
        item.latest_delay_minutes = delay
        item.latest_status = t_status
        enriched.append(item)
    return enriched

@router.get("/{train_number}", response_model=TrainDetailOut, summary="Get full train details, timeline, and current section block")
def get_train(train_number: str, db: Session = Depends(get_db)):
    """Fetch complete train metadata, route stops, bottleneck analysis, and current corridor position."""
    return train_service.get_train_detail(db, train_number)

@router.post("", response_model=TrainOut, status_code=status.HTTP_201_CREATED, summary="Create a new train (Admin only)")
def create_train(
    train_in: TrainCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin-only endpoint to register a new train in the railway system."""
    existing = train_repo.get_by_number(db, train_in.train_number)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Train with number '{train_in.train_number}' already exists."
        )
    return train_repo.create(db, train_in)

@router.put("/{train_number}", response_model=TrainOut, summary="Update an existing train (Admin only)")
def update_train(
    train_number: str,
    train_in: TrainUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin-only endpoint to update an existing train's specifications or route."""
    train = train_repo.get_by_number(db, train_number)
    if not train:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Train with number '{train_number}' not found."
        )
    return train_repo.update(db, train, train_in)

