from typing import Optional, List
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select, or_
from app.models.train import Train
from app.models.station import Station
from app.schemas.train import TrainCreate, TrainUpdate

class TrainRepository:
    def get_by_id(self, db: Session, train_id: int) -> Optional[Train]:
        stmt = select(Train).options(
            selectinload(Train.origin_station),
            selectinload(Train.destination_station),
            selectinload(Train.schedules)
        ).where(Train.id == train_id)
        return db.scalar(stmt)

    def get_by_number(self, db: Session, train_number: str) -> Optional[Train]:
        stmt = select(Train).options(
            selectinload(Train.origin_station),
            selectinload(Train.destination_station),
            selectinload(Train.schedules)
        ).where(Train.train_number == train_number.strip())
        return db.scalar(stmt)

    def create(self, db: Session, train_in: TrainCreate) -> Train:
        train = Train(
            train_number=train_in.train_number.strip(),
            name=train_in.name.strip(),
            train_type=train_in.train_type or "Superfast Express",
            priority=train_in.priority or "STANDARD",
            origin_station_id=train_in.origin_station_id,
            destination_station_id=train_in.destination_station_id,
            distance_km=train_in.distance_km or 0.0,
            max_mps=train_in.max_mps or 110,
            coaches_info=train_in.coaches_info or "16 Coaches (LHB)",
            loco_info=train_in.loco_info or "WAP-7 RPM",
            route_name=train_in.route_name or "Mainline",
            is_active=train_in.is_active if train_in.is_active is not None else True,
        )
        db.add(train)
        db.commit()
        db.refresh(train)
        return train

    def update(self, db: Session, train: Train, train_in: TrainUpdate) -> Train:
        update_data = train_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(train, field, value)
        db.commit()
        db.refresh(train)
        return train

    def get_multi(
        self,
        db: Session,
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None,
        train_type: Optional[str] = None,
        station_id: Optional[int] = None
    ) -> List[Train]:
        stmt = select(Train).options(
            selectinload(Train.origin_station),
            selectinload(Train.destination_station)
        )
        if search:
            q = f"%{search.strip()}%"
            stmt = stmt.where(or_(Train.train_number.ilike(q), Train.name.ilike(q)))
        if train_type and train_type != "All":
            stmt = stmt.where(Train.train_type == train_type)
        if station_id:
            stmt = stmt.where(or_(
                Train.origin_station_id == station_id,
                Train.destination_station_id == station_id
            ))
        stmt = stmt.order_by(Train.train_number).offset(skip).limit(limit)
        return list(db.scalars(stmt).all())

train_repo = TrainRepository()
