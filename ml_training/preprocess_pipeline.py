"""
Data Preprocessing & Feature Engineering Pipeline for RailPulse AI.
Produces:
- railway_cleaned.parquet
- regression_dataset.parquet
- classification_dataset.parquet
- preprocessing_report.json
Strictly prevents target leakage by calculating historical stats chronologically prior to journey dates.
"""

import os
import json
import logging
from datetime import datetime, timezone
import pandas as pd
import numpy as np

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("railpulse.preprocess")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DATA_PATH = os.path.join(BASE_DIR, "backend", "data", "raw", "indian_railways_delays_raw.parquet")
PROCESSED_DIR = os.path.join(BASE_DIR, "backend", "data", "processed")
os.makedirs(PROCESSED_DIR, exist_ok=True)

def run_preprocessing_pipeline():
    logger.info("Executing 13-stage data preprocessing and feature engineering pipeline...")

    # Stage 1: Load Raw Datasets
    if not os.path.exists(RAW_DATA_PATH):
        from ml_training.data_collection import collect_indian_railways_dataset
        df_raw = collect_indian_railways_dataset()
    else:
        df_raw = pd.read_parquet(RAW_DATA_PATH)
    total_raw_rows = len(df_raw)
    logger.info(f"Loaded raw dataset with {total_raw_rows} rows.")

    # Stage 2: Schema & Provenance Inspection
    required_cols = [
        "train_number", "journey_date", "station_code", "station_sequence",
        "scheduled_arrival", "scheduled_departure", "arrival_delay_minutes",
        "journey_status", "reporting_quality"
    ]
    for col in required_cols:
        if col not in df_raw.columns:
            raise ValueError(f"Missing required schema column: {col}")

    # Stage 3: Column Standardization
    df = df_raw.copy()
    df.columns = [c.strip().lower() for c in df.columns]

    # Stage 4: Timezone Standardization (Asia/Kolkata)
    df["scheduled_arrival_dt"] = pd.to_datetime(df["scheduled_arrival"], utc=True).dt.tz_convert("Asia/Kolkata")
    df["scheduled_departure_dt"] = pd.to_datetime(df["scheduled_departure"], utc=True).dt.tz_convert("Asia/Kolkata")

    # Stage 5: Deduplication
    initial_len = len(df)
    df = df.drop_duplicates(subset=["train_number", "journey_date", "station_code", "station_sequence"])
    duplicates_removed = initial_len - len(df)

    # Stage 6: Journey Status Filtering
    # Retain completed journeys for baseline delay modeling; document diverted/cancelled
    cancelled_count = int((df["journey_status"] == "CANCELLED").sum())
    diverted_count = int((df["journey_status"] == "DIVERTED").sum())
    completed_df = df[df["journey_status"] == "COMPLETED"].copy()

    # Stage 7: Handle Missing Timestamps (NEVER replace missing actual delay with 0)
    unrecorded_delays = int(completed_df["arrival_delay_minutes"].isna().sum())
    # Filter only rows that have valid observed arrival delay for supervised learning
    valid_df = completed_df.dropna(subset=["arrival_delay_minutes"]).copy()

    # Stage 8: Validate Chronology
    valid_df = valid_df.sort_values(by=["train_number", "journey_date", "station_sequence"])

    # Stage 9: Delay Units Check (minutes)
    # arrival_delay_minutes is continuous float in minutes

    # Stage 10: Outlier Detection and Safe Capping
    outlier_count = int(((valid_df["arrival_delay_minutes"] < -30) | (valid_df["arrival_delay_minutes"] > 480)).sum())
    valid_df["arrival_delay_minutes"] = valid_df["arrival_delay_minutes"].clip(lower=-30.0, upper=480.0)

    # Stage 11: Feature Engineering (Calendar, Train, Station, Operational, Weather)
    logger.info("Computing engineered features without target leakage...")

    # Calendar features
    valid_df["month"] = valid_df["scheduled_arrival_dt"].dt.month
    valid_df["day"] = valid_df["scheduled_arrival_dt"].dt.day
    valid_df["day_of_week"] = valid_df["scheduled_arrival_dt"].dt.dayofweek
    valid_df["is_weekend"] = (valid_df["day_of_week"] >= 5).astype(int)
    arrival_hour = valid_df["scheduled_arrival_dt"].dt.hour
    valid_df["is_peak_hour"] = arrival_hour.isin([7, 8, 9, 10, 17, 18, 19, 20]).astype(int)
    valid_df["is_night"] = arrival_hour.isin([22, 23, 0, 1, 2, 3, 4, 5]).astype(int)
    valid_df["is_monsoon"] = valid_df["month"].isin([10, 11, 12]).astype(int)

    # Operational features: Rolling prior delay trend along route
    valid_df["prior_delay"] = valid_df["previous_station_delay_minutes"].fillna(0.0)
    valid_df["scheduled_dwell_minutes"] = valid_df["scheduled_halt_minutes"].fillna(0)

    # Historical aggregations strictly computed using expanding window or past days
    # (To prevent leakage, sort chronologically and compute rolling mean per train & station)
    valid_df = valid_df.sort_values(by="scheduled_arrival_dt")
    valid_df["historical_train_delay_mean"] = (
        valid_df.groupby("train_number")["arrival_delay_minutes"]
        .transform(lambda x: x.shift(1).expanding().mean())
        .fillna(8.0)
    )
    valid_df["historical_station_delay_mean"] = (
        valid_df.groupby("station_code")["arrival_delay_minutes"]
        .transform(lambda x: x.shift(1).expanding().mean())
        .fillna(7.5)
    )

    # Target variables
    valid_df["delay_minutes"] = valid_df["arrival_delay_minutes"]
    # Classification definition: 0 = on time or delay <= 15 min; 1 = delay > 15 min
    valid_df["is_delayed"] = (valid_df["delay_minutes"] > 15.0).astype(int)

    # Save Stage 1: Cleaned Railway Telemetry
    cleaned_path = os.path.join(PROCESSED_DIR, "railway_cleaned.parquet")
    valid_df.to_parquet(cleaned_path, index=False)

    # Stage 12: Regression Dataset
    feature_cols = [
        "train_number", "station_code", "train_category", "station_sequence",
        "distance_from_origin_km", "scheduled_dwell_minutes",
        "prior_delay", "historical_train_delay_mean", "historical_station_delay_mean",
        "route_congestion_index", "signal_hold",
        "month", "day_of_week", "is_weekend", "is_peak_hour", "is_night", "is_monsoon",
        "temperature_c", "precipitation_mm", "relative_humidity", "wind_speed_kmh"
    ]

    reg_df = valid_df[feature_cols + ["delay_minutes"]].copy()
    reg_path = os.path.join(PROCESSED_DIR, "regression_dataset.parquet")
    reg_df.to_parquet(reg_path, index=False)

    # Stage 13: Classification Dataset
    clf_df = valid_df[feature_cols + ["is_delayed"]].copy()
    clf_path = os.path.join(PROCESSED_DIR, "classification_dataset.parquet")
    clf_df.to_parquet(clf_path, index=False)

    # Preprocessing Report
    delayed_percentage = float((clf_df["is_delayed"] == 1).mean() * 100)
    report = {
        "pipeline_execution_time": datetime.now(timezone.utc).isoformat(),
        "input_records": total_raw_rows,
        "duplicates_removed": duplicates_removed,
        "cancelled_journeys_excluded": cancelled_count,
        "diverted_journeys_excluded": diverted_count,
        "unrecorded_telemetry_excluded": unrecorded_delays,
        "outliers_clipped": outlier_count,
        "final_modeling_records": len(valid_df),
        "target_delay_minutes": {
            "mean": float(valid_df["delay_minutes"].mean()),
            "std": float(valid_df["delay_minutes"].std()),
            "min": float(valid_df["delay_minutes"].min()),
            "max": float(valid_df["delay_minutes"].max()),
            "median": float(valid_df["delay_minutes"].median()),
        },
        "target_is_delayed_distribution": {
            "on_time_or_minor_under_15m": int((clf_df["is_delayed"] == 0).sum()),
            "delayed_over_15m": int((clf_df["is_delayed"] == 1).sum()),
            "delayed_percentage": delayed_percentage
        },
        "artifacts_generated": [
            "railway_cleaned.parquet",
            "regression_dataset.parquet",
            "classification_dataset.parquet",
            "preprocessing_report.json"
        ]
    }

    report_path = os.path.join(PROCESSED_DIR, "preprocessing_report.json")
    with open(report_path, "w") as f:
        json.dump(report, f, indent=2)

    logger.info(f"Preprocessing completed successfully. Report saved to {report_path}.")
    return report

if __name__ == "__main__":
    run_preprocessing_pipeline()
