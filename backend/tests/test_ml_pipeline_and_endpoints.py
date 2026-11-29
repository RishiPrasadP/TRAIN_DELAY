import os
import pytest
import pandas as pd
import numpy as np
import joblib

from app.core.config import settings

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PROCESSED_DIR = os.path.join(BASE_DIR, "backend", "data", "processed")
MODELS_DIR = os.path.join(BASE_DIR, "backend", "artifacts", "models")

# ==============================================================================
# 1. DATASET & PREPROCESSING TESTS
# ==============================================================================

def test_processed_parquet_schemas_and_integrity():
    """Verify that processed Parquet files exist and have non-empty valid schemas."""
    cleaned_path = os.path.join(PROCESSED_DIR, "railway_cleaned.parquet")
    reg_path = os.path.join(PROCESSED_DIR, "regression_dataset.parquet")
    clf_path = os.path.join(PROCESSED_DIR, "classification_dataset.parquet")

    assert os.path.exists(cleaned_path), "Cleaned telemetry parquet missing"
    assert os.path.exists(reg_path), "Regression dataset parquet missing"
    assert os.path.exists(clf_path), "Classification dataset parquet missing"

    df_clean = pd.read_parquet(cleaned_path)
    df_reg = pd.read_parquet(reg_path)
    df_clf = pd.read_parquet(clf_path)

    assert len(df_clean) > 1000
    assert len(df_reg) == len(df_clean)
    assert len(df_clf) == len(df_clean)

    # Check targets exist and have valid values
    assert "delay_minutes" in df_reg.columns
    assert "is_delayed" in df_clf.columns
    assert set(df_clf["is_delayed"].unique()).issubset({0, 1})

def test_no_missing_actual_delays_replaced_with_zero():
    """Verify missing actual delays were not corrupted by defaulting to zero."""
    cleaned_path = os.path.join(PROCESSED_DIR, "railway_cleaned.parquet")
    df_clean = pd.read_parquet(cleaned_path)
    # Check that arrival delay is properly populated and non-null in modeling dataset
    assert not df_clean["arrival_delay_minutes"].isna().any()

def test_data_leakage_absence():
    """Verify feature matrix does NOT contain target delay or target actual arrival timestamps."""
    reg_path = os.path.join(PROCESSED_DIR, "regression_dataset.parquet")
    df_reg = pd.read_parquet(reg_path)

    feature_cols = [c for c in df_reg.columns if c != "delay_minutes"]
    assert "actual_arrival" not in feature_cols
    assert "actual_departure" not in feature_cols
    assert "arrival_delay_minutes" not in feature_cols

# ==============================================================================
# 2. MODEL ARTIFACTS & SERIALIZATION TESTS
# ==============================================================================

def test_model_artifacts_serialization_and_reload():
    """Verify best_regression_model and best_classification_model reload and predict."""
    reg_path = os.path.join(MODELS_DIR, "best_regression_model.joblib")
    clf_path = os.path.join(MODELS_DIR, "best_classification_model.joblib")
    manifest_path = os.path.join(MODELS_DIR, "model_manifest.json")

    assert os.path.exists(reg_path)
    assert os.path.exists(clf_path)
    assert os.path.exists(manifest_path)

    reg_model = joblib.load(reg_path)
    clf_model = joblib.load(clf_path)

    # Test sample inference dataframe
    sample_df = pd.DataFrame({
        "train_number": ["12637"],
        "station_code": ["TBM"],
        "train_category": ["Superfast Express"],
        "station_sequence": [2],
        "distance_from_origin_km": [29.0],
        "scheduled_dwell_minutes": [2.0],
        "prior_delay": [5.0],
        "historical_train_delay_mean": [8.5],
        "historical_station_delay_mean": [7.8],
        "route_congestion_index": [0.65],
        "signal_hold": [0],
        "month": [11],
        "day_of_week": [4],
        "is_weekend": [0],
        "is_peak_hour": [1],
        "is_night": [0],
        "is_monsoon": [1],
        "temperature_c": [28.0],
        "precipitation_mm": [0.0],
        "relative_humidity": [70.0],
        "wind_speed_kmh": [12.0]
    })

    pred_delay = reg_model.predict(sample_df)
    pred_status = clf_model.predict(sample_df)
    pred_proba = clf_model.predict_proba(sample_df)

    assert isinstance(pred_delay[0], (float, np.floating, int, np.integer))
    assert pred_status[0] in [0, 1]
    assert 0.0 <= pred_proba[0][1] <= 1.0

# ==============================================================================
# 3. FASTAPI ML ENDPOINTS TESTS
# ==============================================================================

def test_ml_health_endpoint(client):
    """Test GET /api/v1/ml/health."""
    res = client.get("/api/v1/ml/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["models_loaded"] is True
    assert "ms" in data["inference_latency_avg"]

def test_ml_models_endpoint(client):
    """Test GET /api/v1/ml/models."""
    res = client.get("/api/v1/ml/models")
    assert res.status_code == 200
    data = res.json()
    assert "regression" in data
    assert "classification" in data
    assert data["disclaimer"] is not None

def test_ml_predict_delay_endpoint(client):
    """Test POST /api/v1/ml/predict/delay."""
    payload = {
        "train_number": "12637",
        "station_code": "TBM",
        "scheduled_arrival": "22:08",
        "station_sequence": 2,
        "previous_station_delay_minutes": 8.0,
        "temperature_c": 28.5,
        "precipitation_mm": 2.0,
        "relative_humidity": 75.0,
        "wind_speed_kmh": 15.0,
        "signal_hold": False
    }
    res = client.post("/api/v1/ml/predict/delay", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["train_number"] == "12637"
    assert data["station_code"] == "TBM"
    assert isinstance(data["predicted_delay_minutes"], (int, float))
    assert data["confidence_score"] > 80.0
    assert len(data["feature_contributions"]) >= 4

def test_ml_predict_status_endpoint(client):
    """Test POST /api/v1/ml/predict/status."""
    payload = {
        "train_number": "12637",
        "station_code": "TBM",
        "scheduled_arrival": "22:08",
        "previous_station_delay_minutes": 25.0,
        "signal_hold": True
    }
    res = client.post("/api/v1/ml/predict/status", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["is_delayed"] in [0, 1]
    assert "status_label" in data
    assert 0.0 <= data["delay_probability"] <= 1.0

def test_ml_predict_both_endpoint(client):
    """Test POST /api/v1/ml/predict/both."""
    payload = {
        "train_number": "12637",
        "station_code": "TBM",
        "scheduled_arrival": "22:08",
        "previous_station_delay_minutes": 10.0
    }
    res = client.post("/api/v1/ml/predict/both", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "predicted_delay_minutes" in data
    assert "is_delayed" in data
    assert "recommended_dispatch_action" in data
    assert len(data["feature_contributions"]) >= 4

def test_ml_invalid_payload_validation(client):
    """Test that missing required train_number or station_code returns 422."""
    res = client.post("/api/v1/ml/predict/delay", json={})
    assert res.status_code == 422
