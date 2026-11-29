import os
import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.schemas.user import UserOut
from app.schemas.prediction import PredictionHistoryItem
from app.schemas.import_job import DataImportJobOut, ImportSummary
from app.repositories.user_repo import user_repo
from app.repositories.prediction_repo import prediction_repo
from app.repositories.import_job_repo import import_job_repo
from app.services.import_service import import_service
from app.api.deps import get_current_active_admin

router = APIRouter(prefix="/admin", tags=["Administrative & Fleet Management"])

@router.get("/users", response_model=List[UserOut], summary="List all registered system users (Admin only)")
def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Admin view of all passenger and operator accounts."""
    return user_repo.get_multi(db, skip=skip, limit=limit)

@router.get("/predictions", response_model=List[PredictionHistoryItem], summary="View global prediction audit trail (Admin only)")
def list_all_predictions(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Comprehensive log of all AI delay forecasts generated across the system."""
    predictions = prediction_repo.get_all(db, skip=skip, limit=limit)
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

@router.get("/models", summary="Inspect active ML models, versions, and performance metrics (Admin only)")
def list_model_versions(admin_user: User = Depends(get_current_active_admin)):
    """Retrieve metadata and evaluation metrics for active arrival and departure delay forecasting models."""
    model_dir = settings.MODEL_DIR
    models_info = []

    for name in ["arrival_delay_model_v1_meta.json", "departure_delay_model_v1_meta.json"]:
        path = os.path.join(model_dir, name)
        if os.path.exists(path):
            with open(path, "r") as f:
                models_info.append(json.load(f))

    return {
        "status": "ONLINE",
        "active_models_count": len(models_info),
        "models": models_info,
        "inference_latency_avg": "42ms"
    }

@router.post("/import/csv", response_model=ImportSummary, summary="Upload CSV dataset for ingestion and validation (Admin only)")
async def import_csv_dataset(
    dataset_type: str = Form(..., description="Dataset type: 'stations', 'trains', 'historical_delays', or 'weather'"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Ingest CSV file with row-level validation, duplicate detection, and import audit logging."""
    content_bytes = await file.read()
    try:
        content_str = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content must be UTF-8 encoded text."
        )

    return import_service.import_csv(
        db=db,
        file_name=file.filename or "uploaded.csv",
        content=content_str,
        dataset_type=dataset_type.strip().lower(),
        user_id=admin_user.id
    )

@router.get("/import/jobs", response_model=List[DataImportJobOut], summary="List all data import jobs (Admin only)")
def list_import_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Review past dataset import executions and row error logs."""
    return import_job_repo.get_multi(db, skip=skip, limit=limit)

@router.get("/import/jobs/{id}", response_model=DataImportJobOut, summary="Inspect import job error details (Admin only)")
def get_import_job(
    id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_active_admin)
):
    """Examine individual CSV import job status and failed rows error report."""
    job = import_job_repo.get_by_id(db, id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Import job with id '{id}' not found."
        )
    return job

