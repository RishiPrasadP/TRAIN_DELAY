from typing import Optional, List
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import select
from app.models.prediction import Prediction

class PredictionRepository:
    def get_by_id(self, db: Session, prediction_id: int) -> Optional[Prediction]:
        stmt = select(Prediction).options(
            selectinload(Prediction.train),
            selectinload(Prediction.origin_station),
            selectinload(Prediction.destination_station)
        ).where(Prediction.id == prediction_id)
        return db.scalar(stmt)

    def create(self, db: Session, prediction: Prediction) -> Prediction:
        db.add(prediction)
        db.commit()
        db.refresh(prediction)
        return prediction

    def get_user_history(
        self,
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 50
    ) -> List[Prediction]:
        stmt = select(Prediction).options(
            selectinload(Prediction.train)
        ).where(
            Prediction.user_id == user_id
        ).order_by(Prediction.created_at.desc()).offset(skip).limit(limit)
        return list(db.scalars(stmt).all())

    def get_all(
        self,
        db: Session,
        skip: int = 0,
        limit: int = 50
    ) -> List[Prediction]:
        stmt = select(Prediction).options(
            selectinload(Prediction.train)
        ).order_by(Prediction.created_at.desc()).offset(skip).limit(limit)
        return list(db.scalars(stmt).all())

prediction_repo = PredictionRepository()
