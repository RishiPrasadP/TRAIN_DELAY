from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import select, or_
from app.models.station import Station
from app.schemas.station import StationCreate, StationUpdate

class StationRepository:
    def get_by_id(self, db: Session, station_id: int) -> Optional[Station]:
        return db.get(Station, station_id)

    def get_by_code(self, db: Session, code: str) -> Optional[Station]:
        stmt = select(Station).where(Station.code == code.upper().strip())
        return db.scalar(stmt)

    def create(self, db: Session, station_in: StationCreate) -> Station:
        station = Station(
            code=station_in.code.upper().strip(),
            name=station_in.name.strip(),
            division=station_in.division or "MAS",
            zone=station_in.zone or "SR",
            latitude=station_in.latitude,
            longitude=station_in.longitude,
            platform_count=station_in.platform_count or 4,
        )
        db.add(station)
        db.commit()
        db.refresh(station)
        return station

    def get_multi(
        self,
        db: Session,
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None,
        division: Optional[str] = None,
        zone: Optional[str] = None
    ) -> List[Station]:
        stmt = select(Station)
        if search:
            q = f"%{search.strip()}%"
            stmt = stmt.where(or_(Station.code.ilike(q), Station.name.ilike(q)))
        if division:
            stmt = stmt.where(Station.division == division.upper())
        if zone:
            stmt = stmt.where(Station.zone == zone.upper())
        stmt = stmt.order_by(Station.code).offset(skip).limit(limit)
        return list(db.scalars(stmt).all())

station_repo = StationRepository()
