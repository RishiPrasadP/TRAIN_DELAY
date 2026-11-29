from typing import Optional, List
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select
from app.models.schedule import Schedule
from app.schemas.schedule import ScheduleCreate, ScheduleUpdate

class ScheduleRepository:
    def get_by_id(self, db: Session, schedule_id: int) -> Optional[Schedule]:
        return db.get(Schedule, schedule_id)

    def get_by_train_id(self, db: Session, train_id: int) -> List[Schedule]:
        stmt = select(Schedule).options(selectinload(Schedule.station)).where(
            Schedule.train_id == train_id
        ).order_by(Schedule.stop_sequence)
        return list(db.scalars(stmt).all())

    def create(self, db: Session, schedule_in: ScheduleCreate) -> Schedule:
        schedule = Schedule(
            train_id=schedule_in.train_id,
            station_id=schedule_in.station_id,
            stop_sequence=schedule_in.stop_sequence,
            scheduled_arrival=schedule_in.scheduled_arrival,
            scheduled_departure=schedule_in.scheduled_departure,
            distance_from_source_km=schedule_in.distance_from_source_km or 0.0,
            platform_number=schedule_in.platform_number or "1",
            day_offset=schedule_in.day_offset or 0,
            stop_duration_minutes=schedule_in.stop_duration_minutes or 2,
        )
        db.add(schedule)
        db.commit()
        db.refresh(schedule)
        return schedule

    def update(self, db: Session, schedule: Schedule, schedule_in: ScheduleUpdate) -> Schedule:
        update_data = schedule_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(schedule, field, value)
        db.commit()
        db.refresh(schedule)
        return schedule

    def delete(self, db: Session, schedule: Schedule) -> None:
        db.delete(schedule)
        db.commit()

schedule_repo = ScheduleRepository()
