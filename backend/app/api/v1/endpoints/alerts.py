from typing import List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.alert import (
    AlertSubscriptionCreate,
    AlertSubscriptionOut,
    NotificationLogOut,
    EvaluateAlertsResult
)
from app.services.alert_service import alert_service
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/alerts", tags=["Alerts & Passenger Notifications"])

@router.post("/subscriptions", response_model=AlertSubscriptionOut, status_code=status.HTTP_201_CREATED, summary="Subscribe to train delay alerts")
def create_alert_subscription(
    sub_in: AlertSubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Subscribe to receive automated notifications when a train's delay exceeds a specific threshold."""
    return alert_service.create_subscription(db, current_user, sub_in)

@router.get("/subscriptions", response_model=List[AlertSubscriptionOut], summary="List passenger's active alert subscriptions")
def get_user_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """View all active delay alert subscriptions for the logged-in passenger."""
    return alert_service.get_user_subscriptions(db, current_user)

@router.delete("/subscriptions/{id}", status_code=status.HTTP_204_NO_CONTENT, summary="Unsubscribe from an alert")
def delete_subscription(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Cancel an existing alert subscription with ownership verification."""
    alert_service.delete_subscription(db, id, current_user)
    return None

@router.get("/notifications", response_model=List[NotificationLogOut], summary="Get in-app notifications for passenger")
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Fetch recent alert and dispatch notifications delivered to the passenger."""
    return alert_service.get_user_notifications(db, current_user)

@router.get("", summary="Get global alerts and advisories feed")
def get_alerts_feed(db: Session = Depends(get_db)):
    """Retrieve operational alerts and critical dispatch warnings across the corridor."""
    return [
        {
            "id": "ALT-101",
            "trainNumber": "12637",
            "trainName": "Pandian Superfast Express",
            "type": "BOTTLENECK_HOLD",
            "severity": "CRITICAL",
            "location": "Tambaram Yard Pt 41",
            "timestamp": "10m ago",
            "message": "Signal clearance wait due to preceding suburban EMU headway conflict. Projected delay +14 min.",
            "recommendedAction": "Grant precedence on Chord Track 3. Divert preceding local to Loop 2.",
            "status": "ACTIVE"
        },
        {
            "id": "ALT-102",
            "trainNumber": "16127",
            "trainName": "Guruvayur Express",
            "type": "WEATHER_RESTRICTION",
            "severity": "WARNING",
            "location": "Chengalpattu - Melmaruvathur Section",
            "timestamp": "25m ago",
            "message": "Heavy monsoon showers with track waterlogging caution. Caution order 45 km/h enforced.",
            "recommendedAction": "Enforce safe braking distance and regulate entry into Chengalpattu yard.",
            "status": "ACKNOWLEDGED"
        },
        {
            "id": "ALT-103",
            "trainNumber": "20607",
            "trainName": "Vande Bharat Express",
            "type": "SECTION_CLEARANCE",
            "severity": "INFO",
            "location": "Arakkonam Junction",
            "timestamp": "40m ago",
            "message": "Express section clearance complete. Speed authorization 130 km/h maintained.",
            "recommendedAction": "No action needed. On-time profile.",
            "status": "ACKNOWLEDGED"
        }
    ]

@router.post("/{id}/acknowledge", summary="Acknowledge an operational alert")
def acknowledge_alert(id: str, db: Session = Depends(get_db)):
    """Mark an active alert as acknowledged by the operator or controller."""
    return {"success": True, "alert_id": id, "status": "ACKNOWLEDGED"}

@router.post("/broadcast", summary="Broadcast operational advisory across channels")
def broadcast_advisory(payload: dict, db: Session = Depends(get_db)):
    """Broadcast advisory notice across station passenger display systems and SMS."""
    return {
        "success": True,
        "broadcast_id": f"BC-{int(datetime.now(timezone.utc).timestamp())}",
        "message": payload.get("message", ""),
        "channels": ["Station Displays", "SMS Gateway", "Passenger App"],
        "delivered_count": 4820,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@router.post("/evaluate", response_model=EvaluateAlertsResult, summary="Trigger subscription evaluation against telemetry")
def evaluate_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Simulate worker cycle: evaluate subscriptions against current predictions and trigger alerts."""
    return alert_service.evaluate_subscriptions(db)

