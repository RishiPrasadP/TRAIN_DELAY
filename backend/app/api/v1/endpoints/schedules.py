from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schedule import ScheduleOut, ScheduleCreate, ScheduleUpdate
from app.schemas.train import ScheduleItemOut
from app.repositories.schedule_repo import schedule_repo
from app.repositories.train_repo import train_repo
from app.api.deps import get_current_active_admin
from app.models.user import User

router = APIRouter(prefix="/schedules", tags=["Schedules & Timetables"])

@router.get("/train/{train_number}", response_model=List[ScheduleItemOut], summary="Get timetable schedule for a train")
def get_train_schedule(train_number: str, db: Session = Depends(get_db)):
    """Retrieve the ordered station-by-station schedule for a given train number."""
    train = train_repo.get_by_number(db, train_number)
    if not train and train_number.isdigit():
        train = train_repo.get_by_id(db, int(train_number))
    if not train:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Train with number '{train_number}' not found."
        )
    schedules = schedule_repo.get_by_train_id(db, train.id)
    return [
        ScheduleItemOut(
            id=s.id,
            station_id=s.station_id,
            station_code=s.station.code,
            station_name=s.station.name,
            stop_sequence=s.stop_sequence,
            scheduled_arrival=s.scheduled_arrival,
            scheduled_departure=s.scheduled_departure,
            actual_departure=s.scheduled_departure,
            delay_minutes=0.0,
            distance_from_source_km=s.distance_from_source_km,
            platform_number=s.platform_number,
            status="Upcoming",
            stop_duration_minutes=s.stop_duration_minutes,
        )
        for s in schedules
    ]

@router.post("", response_model=ScheduleOut, status_code=status.HTTP_201_CREATED, summary="Create a new schedule stop (Admin only)")
def create_schedule(
    schedule_in: ScheduleCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin-only endpoint to add a stop to a train's timetable."""
    return schedule_repo.create(db, schedule_in)

@router.put("/{id}", response_model=ScheduleOut, summary="Update a schedule stop (Admin only)")
def update_schedule(
    id: int,
    schedule_in: ScheduleUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin-only endpoint to update a train's stop timings."""
    schedule = schedule_repo.get_by_id(db, id)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Schedule stop with id '{id}' not found."
        )
    return schedule_repo.update(db, schedule, schedule_in)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a schedule stop (Admin only)")
def delete_schedule(
    id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin-only endpoint to remove a stop from a train's timetable."""
    schedule = schedule_repo.get_by_id(db, id)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Schedule stop with id '{id}' not found."
        )
    schedule_repo.delete(db, schedule)
    return None

