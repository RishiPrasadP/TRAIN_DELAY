from typing import Optional, List
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user import User
from app.models.prediction import Prediction
from app.schemas.prediction import PredictionRequest, PredictionOut, PredictionHistoryItem
from app.repositories.train_repo import train_repo
from app.repositories.station_repo import station_repo
from app.repositories.prediction_repo import prediction_repo
from app.ml.predictor import predictor

class PredictionService:
    def predict_and_save(
        self,
        db: Session,
        req: PredictionRequest,
        target: str = "both",
        current_user: Optional[User] = None
    ) -> PredictionOut:
        train = train_repo.get_by_number(db, req.train_number)
        if not train:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Train number '{req.train_number}' not found in active fleet registry."
            )

        origin_stn = station_repo.get_by_code(db, req.origin_station_code or "MS")
        dest_stn = station_repo.get_by_code(db, req.destination_station_code or "MDU")
        current_stn = station_repo.get_by_code(db, req.current_station_code or "TBM")

        stn_code = current_stn.code if current_stn else (origin_stn.code if origin_stn else "MS")

        # Run ML Inference
        res = predictor.predict(
            train_number=train.train_number,
            train_type=train.train_type,
            station_code=stn_code,
            target=target,
            weather=req.weather or "Clear",
            signal_hold=req.signal_hold or False,
            prior_delay=req.prior_delay_minutes or 0.0,
            time_slot=req.time_slot or "Peak"
        )

        # Persist prediction
        pred_record = Prediction(
            user_id=current_user.id if current_user else None,
            train_id=train.id,
            origin_station_id=origin_stn.id if origin_stn else train.origin_station_id,
            destination_station_id=dest_stn.id if dest_stn else train.destination_station_id,
            current_station_id=current_stn.id if current_stn else None,
            predicted_arrival_delay_minutes=res["arrival_delay_minutes"],
            predicted_departure_delay_minutes=res["departure_delay_minutes"],
            confidence_score=res["confidence_score"],
            probability_on_time=res["probability_distribution"]["on_time"],
            probability_moderate=res["probability_distribution"]["moderate"],
            probability_severe=res["probability_distribution"]["severe"],
            classification=res["classification"],
            feature_contributions=res["feature_contributions"],
            recommended_dispatch_action=res["recommended_dispatch_action"],
            is_synthetic_demo=True,
        )
        saved = prediction_repo.create(db, pred_record)

        return PredictionOut(
            id=saved.id,
            train_number=train.train_number,
            train_name=train.name,
            arrival_delay_minutes=res["arrival_delay_minutes"],
            departure_delay_minutes=res["departure_delay_minutes"],
            delay_variance=res["delay_variance"],
            confidence_score=res["confidence_score"],
            classification=res["classification"],
            probability_distribution=res["probability_distribution"],
            feature_contributions=res["feature_contributions"],
            recommended_dispatch_action=res["recommended_dispatch_action"],
            model_metadata=res["model_metadata"],
            is_synthetic_demo=True,
            timestamp=res["timestamp"]
        )

    def get_user_history(
        self,
        db: Session,
        user: User,
        skip: int = 0,
        limit: int = 50
    ) -> List[PredictionHistoryItem]:
        predictions = prediction_repo.get_user_history(db, user_id=user.id, skip=skip, limit=limit)
        return [
            PredictionHistoryItem(
                id=p.id,
                train_number=p.train.train_number,
                train_name=p.train.name,
                predicted_arrival_delay_minutes=p.predicted_arrival_delay_minutes,
                predicted_departure_delay_minutes=p.predicted_departure_delay_minutes,
                classification=p.classification,
                confidence_score=p.confidence_score,
                recommended_dispatch_action=p.recommended_dispatch_action,
                is_synthetic_demo=p.is_synthetic_demo,
                created_at=p.created_at,
            )
            for p in predictions
        ]

    def get_prediction_by_id(
        self,
        db: Session,
        prediction_id: int,
        user: User
    ) -> PredictionHistoryItem:
        p = prediction_repo.get_by_id(db, prediction_id)
        if not p:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Prediction with id '{prediction_id}' not found."
            )
        # Ownership check
        if p.user_id != user.id and user.role != "admin" and not user.is_superuser:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to view this prediction record."
            )
        return PredictionHistoryItem(
            id=p.id,
            train_number=p.train.train_number,
            train_name=p.train.name,
            predicted_arrival_delay_minutes=p.predicted_arrival_delay_minutes,
            predicted_departure_delay_minutes=p.predicted_departure_delay_minutes,
            classification=p.classification,
            confidence_score=p.confidence_score,
            recommended_dispatch_action=p.recommended_dispatch_action,
            is_synthetic_demo=p.is_synthetic_demo,
            created_at=p.created_at,
        )

prediction_service = PredictionService()
