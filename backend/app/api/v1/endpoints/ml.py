from typing import Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_optional_current_user
from app.models.user import User
from app.schemas.ml import (
    MLPredictRequest,
    MLHealthOut,
    MLModelsOut,
    MLPredictDelayOut,
    MLPredictStatusOut,
    MLPredictBothOut
)
from app.ml.prediction_service import prediction_service as ml_service

router = APIRouter(prefix="/ml", tags=["Machine Learning Inference Engine"])

@router.get("/health", response_model=MLHealthOut, summary="Check ML models inference engine health")
def get_ml_health():
    """Verify that regression and classification ML model artifacts are loaded and ready."""
    return ml_service.get_health()

@router.get("/models", response_model=MLModelsOut, summary="Inspect active model specifications and metrics")
def get_ml_models():
    """Retrieve full audit metadata, evaluation metrics (MAE, R2, AUC), and training lineage."""
    return ml_service.get_models()

@router.post("/predict/delay", response_model=MLPredictDelayOut, summary="Predict continuous arrival delay minutes (Regression)")
def predict_delay(
    req: MLPredictRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    """Predict expected train arrival delay in minutes using trained XGBoost Regressor."""
    return ml_service.predict_delay(req, db=db, current_user=current_user)

@router.post("/predict/status", response_model=MLPredictStatusOut, summary="Predict binary on-time / delayed status (Classification)")
def predict_status(
    req: MLPredictRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    """Predict whether a train will be on-time (<= 15m) or delayed (> 15m) using XGBoost Classifier."""
    return ml_service.predict_status(req, db=db, current_user=current_user)

@router.post("/predict/both", response_model=MLPredictBothOut, summary="Simultaneous regression and classification with dispatch advice")
def predict_both(
    req: MLPredictRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    """Compute both predicted delay in minutes and binary probability distribution with operational dispatch advice."""
    return ml_service.predict_both(req, db=db, current_user=current_user)
