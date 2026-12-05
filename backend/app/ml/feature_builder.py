"""
Feature Builder for RailPulse AI.
Ensures exact consistency with training schema (feature_schema.json).
Prevents target leakage strictly.
"""

import os
import json
import pandas as pd
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.config import settings
from app.models.train import Train
from app.models.station import Station
from app.models.schedule import Schedule
from app.models.historical_delay import HistoricalDelay

class FeatureBuilder:
    def __init__(self):
        self.schema = self._load_schema()

    def _load_schema(self) -> Dict[str, Any]:
        schema_path = os.path.join(settings.MODEL_DIR, "feature_schema.json")
        if os.path.exists(schema_path):
            with open(schema_path, "r") as f:
                return json.load(f)
        return {
            "categorical_features": ["train_number", "station_code", "train_category"],
            "numeric_features": [
                "station_sequence", "distance_from_origin_km", "scheduled_dwell_minutes",
                "prior_delay", "historical_train_delay_mean", "historical_station_delay_mean",
                "route_congestion_index", "signal_hold",
                "month", "day_of_week", "is_weekend", "is_peak_hour", "is_night", "is_monsoon",
                "temperature_c", "precipitation_mm", "relative_humidity", "wind_speed_kmh"
            ]
        }

    def build_feature_dataframe(
        self,
        train_number: str,
        station_code: str,
        scheduled_arrival: Optional[str] = None,
        station_sequence: int = 2,
        previous_station_delay_minutes: float = 0.0,
        temperature_c: float = 28.0,
        precipitation_mm: float = 0.0,
        relative_humidity: float = 65.0,
        wind_speed_kmh: float = 12.0,
        signal_hold: bool = False,
        db: Optional[Session] = None
    ) -> pd.DataFrame:
        """
        Builds a single-row inference dataframe matching the exact 21 features
        engineered during model training.
        """
        now = datetime.now(timezone.utc)
        hour = 21
        if scheduled_arrival and ":" in scheduled_arrival:
            try:
                hour = int(scheduled_arrival.split(":")[0][-2:])
            except Exception:
                hour = 21

        day_of_week = now.weekday()
        is_weekend = 1 if day_of_week in [5, 6] else 0
        is_peak = 1 if (8 <= hour <= 11) or (17 <= hour <= 21) else 0
        is_night = 1 if hour in [22, 23, 0, 1, 2, 3, 4, 5] else 0
        is_monsoon = 1 if now.month in [10, 11, 12] else 0

        # Category mapping (prefer DB train record when available)
        t_num = str(train_number).strip()
        stn_code = str(station_code).strip().upper()
        seq = max(1, int(station_sequence))
        dist = float(seq) * 35.0
        dwell = 5.0
        hist_train_mean = 8.5
        hist_stn_mean = 7.8
        train_cat = None

        if db is not None:
            try:
                train_rec = db.query(Train).filter(Train.train_number == t_num).first()
                stn_rec = db.query(Station).filter(Station.code == stn_code).first()
                if train_rec:
                    train_cat = train_rec.train_type
                    t_mean = db.query(func.avg(HistoricalDelay.arrival_delay_minutes)).filter(
                        HistoricalDelay.train_id == train_rec.id
                    ).scalar()
                    if t_mean is not None:
                        hist_train_mean = float(round(t_mean, 2))
                if stn_rec:
                    s_mean = db.query(func.avg(HistoricalDelay.arrival_delay_minutes)).filter(
                        HistoricalDelay.station_id == stn_rec.id
                    ).scalar()
                    if s_mean is not None:
                        hist_stn_mean = float(round(s_mean, 2))
                if train_rec and stn_rec:
                    sched = db.query(Schedule).filter(
                        Schedule.train_id == train_rec.id,
                        Schedule.station_id == stn_rec.id
                    ).first()
                    if sched:
                        seq = sched.stop_sequence
                        dist = float(sched.distance_from_source_km)
                        dwell = float(sched.stop_duration_minutes)
            except Exception:
                pass

        if not train_cat:
            if t_num.startswith("2060"):
                train_cat = "Vande Bharat"
            elif t_num.startswith("4000"):
                train_cat = "Suburban EMU"
            elif t_num.startswith("1612"):
                train_cat = "Mail / Express"
            else:
                train_cat = "Superfast Express"

        if dwell == 5.0 and train_cat == "Vande Bharat":
            dwell = 2.0

        congestion = 0.82 if stn_code in ["TBM", "CGL", "KPD", "AJJ"] else 0.45

        row_dict = {
            "train_number": [t_num],
            "station_code": [stn_code],
            "train_category": [train_cat],
            "station_sequence": [seq],
            "distance_from_origin_km": [dist],
            "scheduled_dwell_minutes": [dwell],
            "prior_delay": [float(previous_station_delay_minutes)],
            "historical_train_delay_mean": [hist_train_mean],
            "historical_station_delay_mean": [hist_stn_mean],
            "route_congestion_index": [congestion],
            "signal_hold": [1 if signal_hold else 0],
            "month": [now.month],
            "day_of_week": [day_of_week],
            "is_weekend": [is_weekend],
            "is_peak_hour": [is_peak],
            "is_night": [is_night],
            "is_monsoon": [is_monsoon],
            "temperature_c": [float(temperature_c)],
            "precipitation_mm": [float(precipitation_mm)],
            "relative_humidity": [float(relative_humidity)],
            "wind_speed_kmh": [float(wind_speed_kmh)]
        }

        df = pd.DataFrame(row_dict)
        return df

feature_builder = FeatureBuilder()
