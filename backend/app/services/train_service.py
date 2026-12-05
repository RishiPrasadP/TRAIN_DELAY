from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.train import Train
from app.models.prediction import Prediction
from app.models.historical_delay import HistoricalDelay
from app.repositories.train_repo import train_repo
from app.repositories.station_repo import station_repo
from app.repositories.schedule_repo import schedule_repo
from app.schemas.train import TrainDetailOut, ScheduleItemOut, TrainOut
from app.schemas.route import RouteSearchResult
from app.schemas.station import StationOut

class TrainService:
    def get_train_detail(self, db: Session, train_identifier: str) -> TrainDetailOut:
        # Check by train_number first, or integer ID
        train = train_repo.get_by_number(db, train_identifier)
        if not train and train_identifier.isdigit():
            train = train_repo.get_by_id(db, int(train_identifier))
        if not train:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Train with identifier '{train_identifier}' not found."
            )

        schedules = schedule_repo.get_by_train_id(db, train.id)
        latest_pred = (
            db.query(Prediction)
            .filter(Prediction.train_id == train.id)
            .order_by(Prediction.created_at.desc())
            .first()
        )
        latest_hist = None if latest_pred else (
            db.query(HistoricalDelay)
            .filter(HistoricalDelay.train_id == train.id)
            .order_by(HistoricalDelay.created_at.desc())
            .first()
        )

        if latest_pred is not None:
            delay_mins = round(float(latest_pred.predicted_arrival_delay_minutes), 1)
            target_station_id = latest_pred.current_station_id
            shap_factors = latest_pred.feature_contributions if isinstance(latest_pred.feature_contributions, list) else []
            status_note = latest_pred.recommended_dispatch_action
        elif latest_hist is not None:
            delay_mins = round(float(latest_hist.arrival_delay_minutes), 1)
            target_station_id = latest_hist.station_id
            shap_factors = []
            status_note = f"Historical record ({latest_hist.delay_reason})"
        else:
            delay_mins = 0.0
            target_station_id = None
            shap_factors = []
            status_note = "Timetable schedule loaded from PostgreSQL; run AI inference for updated forecast."

        # Build ordered stop timeline from DB schedules
        stops = []
        for s in schedules:
            stop_delay = delay_mins if (target_station_id and s.station_id == target_station_id) else 0.0
            stop_status = "Current" if (target_station_id and s.station_id == target_station_id) else "Upcoming"
            stops.append(ScheduleItemOut(
                id=s.id,
                station_id=s.station_id,
                station_code=s.station.code,
                station_name=s.station.name,
                stop_sequence=s.stop_sequence,
                scheduled_arrival=s.scheduled_arrival,
                scheduled_departure=s.scheduled_departure,
                actual_departure=s.scheduled_departure,
                delay_minutes=stop_delay,
                distance_from_source_km=s.distance_from_source_km,
                platform_number=s.platform_number,
                status=stop_status,
                stop_duration_minutes=s.stop_duration_minutes,
            ))

        orig_name = train.origin_station.name if train.origin_station else "Origin"
        orig_code = train.origin_station.code if train.origin_station else ""
        current_loc = {
            "station": f"{orig_name} ({orig_code})" if orig_code else orig_name,
            "block": train.route_name or "Mainline",
            "statusNote": status_note,
        }
        if latest_pred and latest_pred.current_station:
            current_loc["station"] = f"{latest_pred.current_station.name} ({latest_pred.current_station.code})"

        bottlenecks = []
        if delay_mins > 15:
            bottlenecks.append({
                "name": current_loc["station"],
                "severity": "Critical",
                "impact": f"+{delay_mins}m",
                "reason": status_note,
            })

        delay_var = f"+{int(round(delay_mins))} min" if delay_mins > 0 else "0 min"
        status_label = "Severe" if delay_mins > 15 else ("Delayed" if delay_mins > 2 else "On-Time")

        return TrainDetailOut(
            id=train.id,
            train_number=train.train_number,
            name=train.name,
            train_type=train.train_type,
            priority=train.priority,
            origin_station_id=train.origin_station_id,
            destination_station_id=train.destination_station_id,
            origin_station=StationOut.model_validate(train.origin_station),
            destination_station=StationOut.model_validate(train.destination_station),
            distance_km=train.distance_km,
            max_mps=train.max_mps,
            coaches_info=train.coaches_info,
            loco_info=train.loco_info,
            route_name=train.route_name,
            is_active=train.is_active,
            current_location=current_loc,
            delay_minutes=delay_mins,
            delay_variance=delay_var,
            status=status_label,
            speed=0,
            stops=stops,
            bottlenecks=bottlenecks,
            shap_factors=shap_factors,
            latest_delay_minutes=delay_mins,
            latest_status=status_label,
        )

    def search_routes(self, db: Session, origin_code: str, dest_code: str) -> List[RouteSearchResult]:
        origin = station_repo.get_by_code(db, origin_code)
        destination = station_repo.get_by_code(db, dest_code)
        if not origin or not destination:
            return []

        # Find trains that have schedules at both stations where origin sequence < destination sequence
        all_trains = train_repo.get_multi(db, limit=200)
        results = []
        for t in all_trains:
            schedules = schedule_repo.get_by_train_id(db, t.id)
            origin_sched = next((s for s in schedules if s.station_id == origin.id), None)
            dest_sched = next((s for s in schedules if s.station_id == destination.id), None)
            if origin_sched and dest_sched and origin_sched.stop_sequence < dest_sched.stop_sequence:
                results.append(RouteSearchResult(
                    train=TrainOut.model_validate(t),
                    origin_station=StationOut.model_validate(origin),
                    destination_station=StationOut.model_validate(destination),
                    departure_time=origin_sched.scheduled_departure,
                    arrival_time=dest_sched.scheduled_arrival,
                    duration_approx=f"{dest_sched.stop_sequence - origin_sched.stop_sequence} stops / direct",
                    total_stops=dest_sched.stop_sequence - origin_sched.stop_sequence
                ))
        return results

train_service = TrainService()
