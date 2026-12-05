from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import datetime, timezone
from app.core.database import get_db
from app.core.config import settings
from app.integrations.weather_adapter import weather_adapter
from app.integrations.railway_adapter import railway_adapter
from app.ml.model_loader import model_loader

router = APIRouter(tags=["Health & Status"])

@router.get("/health", summary="Service health check")
def health_check():
    """Verify application uptime and environment status."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@router.get("/ready", summary="Readiness check for database and ML models")
def readiness_check(db: Session = Depends(get_db)):
    """Comprehensive readiness probe verifying PostgreSQL connectivity and loaded ML models."""
    db_status = "unhealthy"
    try:
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    ml_status = "loaded" if model_loader.is_loaded else "unloaded"

    return {
        "status": "ready" if (db_status == "connected" and ml_status == "loaded") else "degraded",
        "database": db_status,
        "ml_models": ml_status,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@router.get("/integrations/status", summary="Check external integration adapters status")
async def integrations_status():
    """Report status of external weather and railway provider adapters."""
    w_status = await weather_adapter.get_station_weather("MAS")
    r_status = await railway_adapter.get_live_train_status("12637")

    return {
        "weather_adapter": w_status,
        "railway_adapter": r_status,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

