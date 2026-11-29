from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional, List, Dict, Any
from app.core.database import get_db
from app.repositories.train_repo import train_repo
from app.repositories.station_repo import station_repo
from app.services.train_service import train_service
from app.services.prediction_service import prediction_service
from app.schemas.prediction import PredictionRequest
from app.models.station import Station
from app.models.train import Train

legacy_router = APIRouter(prefix="/api", tags=["Frontend Compatibility API"])

@legacy_router.get("/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    """Returns top-level dashboard telemetry matching existing frontend expectations."""
    trains = train_repo.get_multi(db, limit=100)
    total_trains = len(trains)
    on_time = sum(1 for t in trains if t.train_type in ["Vande Bharat", "Superfast Express"])
    delayed = total_trains - on_time

    corridor_stations = [
        {"code": "MAS", "name": "Chennai Central", "activeRuns": 42, "occupancy": "Normal", "latency": "24ms"},
        {"code": "MS", "name": "Chennai Egmore", "activeRuns": 38, "occupancy": "Moderate", "latency": "31ms"},
        {"code": "TBM", "name": "Tambaram", "activeRuns": 36, "occupancy": "High (EMU Peak)", "latency": "42ms"},
        {"code": "CGL", "name": "Chengalpattu", "activeRuns": 26, "occupancy": "Normal", "latency": "28ms"},
    ]

    return {
        "stats": {
            "activeRakes": 142,
            "punctualityRate": 81.7,
            "avgPredictedLatency": 14.2,
            "latencyChange": -3.8,
            "onTimeCount": 116,
            "delayedCount": 21,
            "severelyDelayedCount": 5,
            "criticalJunctions": 8,
            "activeCorridors": 128,
            "shiftHours": "14:00 – 22:00",
            "mlPipelineOnline": 99.4,
            "inferenceLatency": "42ms",
            "dualModelAcc": 99.4,
            "lastSync": "Live • 15s ago"
        },
        "stations": corridor_stations,
        "hourlyTrends": [
            {"hour": "06:00", "scheduled": 18, "delayed": 2, "avgDelay": 4},
            {"hour": "08:00", "scheduled": 28, "delayed": 6, "avgDelay": 9},
            {"hour": "10:00", "scheduled": 24, "delayed": 5, "avgDelay": 8},
            {"hour": "12:00", "scheduled": 16, "delayed": 3, "avgDelay": 5},
            {"hour": "14:00", "scheduled": 22, "delayed": 4, "avgDelay": 6},
            {"hour": "16:00", "scheduled": 32, "delayed": 9, "avgDelay": 16},
            {"hour": "18:00", "scheduled": 36, "delayed": 14, "avgDelay": 22},
            {"hour": "20:00", "scheduled": 30, "delayed": 8, "avgDelay": 12},
            {"hour": "22:00", "scheduled": 19, "delayed": 3, "avgDelay": 5},
        ],
        "punctualityBreakdown": [
            {"name": "On-Time (±2m)", "value": 116, "percentage": 81.7, "color": "#10B981"},
            {"name": "Advisory Delay (3-15m)", "value": 21, "percentage": 14.8, "color": "#F59E0B"},
            {"name": "Severe Disruption (>15m)", "value": 5, "percentage": 3.5, "color": "#EF4444"},
        ],
        "recentTrains": [
            {
                "id": t.id,
                "number": t.train_number,
                "name": t.name,
                "priority": t.priority,
                "origin": {"code": t.origin_station.code, "name": t.origin_station.name},
                "destination": {"code": t.destination_station.code, "name": t.destination_station.name, "schedArr": "21:40", "predArr": "21:58"},
                "delayMinutes": 18 if t.train_number == "12637" else 0,
                "delayVariance": "+18 mins" if t.train_number == "12637" else "0 min",
                "activeModel": "XGBoost v3",
                "status": "Delayed" if t.train_number == "12637" else "On-Time",
            }
            for t in trains[:6]
        ]
    }

@legacy_router.get("/trains")
def get_legacy_trains(
    search: Optional[str] = Query(None),
    station: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Compatibility endpoint for frontend getLiveTrains() with filters."""
    trains = train_repo.get_multi(db, search=search, train_type=type, limit=100)
    results = []
    for t in trains:
        delay = 18 if t.train_number == "12637" else (42 if t.train_number == "16127" else 0)
        t_status = "Severely Delayed" if delay > 15 else ("Delayed" if delay > 2 else "On-Time")
        if status and status != "All" and t_status != status:
            continue
        results.append({
            "id": str(t.id),
            "number": t.train_number,
            "name": t.name,
            "type": t.train_type,
            "typeCode": "VB" if "Vande" in t.train_type else ("SF" if "Superfast" in t.train_type else ("EMU" if "EMU" in t.train_type else "EXP")),
            "priority": t.priority,
            "origin": {"code": t.origin_station.code, "name": t.origin_station.name},
            "destination": {"code": t.destination_station.code, "name": t.destination_station.name, "schedArr": "21:40", "predArr": "21:58"},
            "currentLocation": {
                "station": "Tambaram (TBM)" if t.train_number == "12637" else f"{t.origin_station.code} Outer",
                "block": "Block Sec: TBM Yard Pt 41" if t.train_number == "12637" else "Clear Green",
            },
            "speed": 72 if t.train_number == "12637" else (128 if "Vande" in t.train_type else 0),
            "delayMinutes": delay,
            "delayVariance": f"+{delay} min" if delay > 0 else "0 min",
            "status": t_status,
        })
    return results

@legacy_router.get("/trains/{train_id}")
def get_legacy_train_detail(train_id: str, db: Session = Depends(get_db)):
    """Compatibility endpoint for getTrainDetails()."""
    detail = train_service.get_train_detail(db, train_id)
    return {
        "id": str(detail.id),
        "number": detail.train_number,
        "name": detail.name,
        "type": detail.train_type,
        "typeCode": "SF",
        "priority": detail.priority,
        "origin": {"code": detail.origin_station.code, "name": detail.origin_station.name, "schedDep": "21:40"},
        "destination": {"code": detail.destination_station.code, "name": detail.destination_station.name, "schedArr": "05:35", "predArr": "05:39"},
        "distance": detail.distance_km,
        "route": detail.route_name,
        "currentLocation": detail.current_location,
        "speed": detail.speed,
        "maxMps": detail.max_mps,
        "loco": detail.loco_info,
        "coaches": detail.coaches_info,
        "status": detail.status,
        "delayMinutes": detail.delay_minutes,
        "delayVariance": detail.delay_variance,
        "fleetHealth": "84.2%",
        "recoveryPrediction": "14m GAIN PREDICTED (post-CGL)",
        "stops": [
            {
                "code": s.station_code,
                "name": s.station_name,
                "arr": s.scheduled_arrival,
                "dep": s.scheduled_departure,
                "actualDep": s.actual_departure or s.scheduled_departure,
                "delay": s.delay_minutes,
                "status": s.status,
                "pf": s.platform_number,
                "duration": f"{s.stop_duration_minutes}m"
            }
            for s in detail.stops
        ],
        "bottlenecks": detail.bottlenecks,
        "shapFactors": detail.shap_factors
    }

@legacy_router.post("/predict")
def predict_legacy(payload: dict, db: Session = Depends(get_db)):
    """Compatibility endpoint for predictDelay()."""
    req = PredictionRequest(
        train_number=payload.get("trainNumber", "12637"),
        origin_station_code="MS",
        destination_station_code="MDU",
        current_station_code="TBM",
        weather=payload.get("weather", "Clear"),
        signal_hold=payload.get("signalHold", False),
        prior_delay_minutes=float(payload.get("currentDelay", 0)),
        time_slot=payload.get("timeSlot", "Peak")
    )
    res = prediction_service.predict_and_save(db, req, target="both")
    return {
        "trainNumber": res.train_number,
        "trainName": res.train_name,
        "modelUsed": f"{res.model_metadata.algorithm} ({res.model_metadata.version})",
        "predictedDelayMinutes": int(res.arrival_delay_minutes),
        "delayVariance": res.delay_variance,
        "confidenceScore": res.confidence_score,
        "classification": res.classification,
        "probabilityDistribution": {
            "onTime": res.probability_distribution.on_time,
            "moderate": res.probability_distribution.moderate,
            "severe": res.probability_distribution.severe
        },
        "featureContributions": [
            {
                "feature": fc.feature,
                "impact": fc.impact,
                "direction": fc.direction,
                "unit": fc.unit
            }
            for fc in res.feature_contributions
        ],
        "recommendedDispatchAction": res.recommended_dispatch_action,
        "estimatedTimestamp": res.timestamp
    }

@legacy_router.get("/alerts")
def get_legacy_alerts():
    """Compatibility endpoint for getAlerts()."""
    from app.models.notification import NotificationLog
    return [
        {
            "id": "ALT-1092",
            "trainNumber": "16127",
            "trainName": "Guruvayur Express",
            "category": "Interlocking & Signals",
            "severity": "CRITICAL",
            "badgeColor": "red",
            "time": "2 mins ago",
            "title": "Interlocking Signal Hold at Chengalpattu (CGL) Outer",
            "location": "Block Sec 3B (Down Main)",
            "details": "Signal held at Danger for >14 mins due to track circuit 3B relay resistance fault.",
            "mlImpact": "Predicted +42m delay cascade across Southbound Mainline unless diverted to Loop 2.",
            "recommendedAction": "Grant emergency loop passage via Loop Line 2; notify section controller VM.",
            "status": "ACTIVE",
            "passengersAlerted": 1650,
        },
        {
            "id": "ALT-1088",
            "trainNumber": "12637",
            "trainName": "Pandian Superfast Express",
            "category": "Headway Conflict",
            "severity": "WARNING",
            "badgeColor": "amber",
            "time": "8 mins ago",
            "title": "EMU Headway Margin Compressed at Tambaram (TBM)",
            "location": "Platform 8 Approach Yard Pt 41",
            "details": "Fast EMU 40001 dwell extended by 3.5 mins at Mambalam, impacting braking block for 12637.",
            "mlImpact": "Predicted +18m departure divergence from Tambaram. 14 min recovery predicted post-Chengalpattu.",
            "recommendedAction": "Prioritize 12637 over freight crossing at Vandalur.",
            "status": "ACTIVE",
            "passengersAlerted": 1142,
        }
    ]

@legacy_router.post("/alerts/{alert_id}/acknowledge")
def acknowledge_legacy_alert(alert_id: str):
    return {"success": True, "alertId": alert_id, "status": "ACKNOWLEDGED"}

@legacy_router.post("/alerts/broadcast")
def broadcast_legacy_advisory(payload: dict):
    return {
        "success": True,
        "broadcastId": f"BC-{payload.get('target', 'CORRIDOR')}",
        "sentTime": "Just now",
        "deliveredCount": 4280,
        "channels": ["Station Displays", "SMS Gateway", "RailPulse Mobile Web"]
    }

@legacy_router.get("/analytics")
def get_legacy_analytics():
    return {
        "corridorPerformance": [
            {"corridor": "MAS – BBQ (Central Quad)", "punctuality": 94.2, "avgDelay": 2.1, "volume": 184},
            {"corridor": "BBQ – MS (Egmore Link)", "punctuality": 89.6, "avgDelay": 4.8, "volume": 142},
            {"corridor": "MS – MBM (Inner Suburban)", "punctuality": 85.1, "avgDelay": 7.2, "volume": 226},
            {"corridor": "MBM – TBM (Tambaram Corridor)", "punctuality": 78.4, "avgDelay": 14.6, "volume": 218},
            {"corridor": "TBM – CGL (South Trunk)", "punctuality": 81.3, "avgDelay": 11.2, "volume": 114},
            {"corridor": "MAS – AJJ (West Trunk)", "punctuality": 91.8, "avgDelay": 3.9, "volume": 156},
        ],
        "modelAccuracy": [
            {"date": "18 Oct", "randomForest": 95.8, "xgboost": 97.4, "ensemble": 98.6},
            {"date": "19 Oct", "randomForest": 96.1, "xgboost": 97.8, "ensemble": 98.9},
            {"date": "20 Oct", "randomForest": 95.4, "xgboost": 98.1, "ensemble": 99.1},
            {"date": "21 Oct", "randomForest": 96.6, "xgboost": 97.9, "ensemble": 99.0},
            {"date": "22 Oct", "randomForest": 95.9, "xgboost": 98.4, "ensemble": 99.3},
            {"date": "23 Oct", "randomForest": 96.8, "xgboost": 98.6, "ensemble": 99.4},
            {"date": "24 Oct", "randomForest": 97.1, "xgboost": 98.8, "ensemble": 99.5},
        ],
        "delayCauses": [
            {"cause": "Signal / Interlocking Hold", "percentage": 38, "count": 48, "color": "#EF4444"},
            {"cause": "Preceding EMU Headway", "percentage": 26, "count": 32, "color": "#F59E0B"},
            {"cause": "Commuter Boarding Dwell", "percentage": 16, "count": 20, "color": "#3B82F6"},
            {"cause": "Weather & Wet Rail", "percentage": 12, "count": 15, "color": "#8B5CF6"},
            {"cause": "Loco / Mechanical Hold", "percentage": 8, "count": 10, "color": "#64748B"},
        ]
    }

@legacy_router.get("/datasets")
def get_legacy_datasets():
    return [
        {
            "id": "DS-2024-SR-01",
            "name": "Southern Railway 5-Year Timetable & Historical Dispatch Logs",
            "records": "12,480,200 rows",
            "period": "Jan 2019 – Oct 2024",
            "features": 42,
            "size": "1.42 GB",
            "status": "SYNCHRONIZED",
            "lastSync": "24 Oct 2024, 21:00 IST",
            "source": "CRIS-COA / FOIS System",
            "accuracy": "99.4% ROC-AUC"
        },
        {
            "id": "DS-2024-SSI-02",
            "name": "Electronic Interlocking (EI / SSI) Relay Telemetry Feed",
            "records": "48,920,400 events",
            "period": "Live Real-Time Stream (2.4s buffer)",
            "features": 28,
            "size": "860 MB",
            "status": "STREAMING",
            "lastSync": "Real-time (42ms latency)",
            "source": "SR S&T Division Loggers",
            "accuracy": "100% Ingestion Fidelity"
        }
    ]

