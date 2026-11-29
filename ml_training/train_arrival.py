"""
Train Arrival Delay Prediction Model (Random Forest vs XGBoost vs Baseline)
Target: arrival_delay_minutes
Chronological Train/Validation/Test split with metrics evaluation and artifact persistence.
"""
import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
import xgboost as xgb

def train_arrival_model():
    data_path = "backend/data/train_delay_synthetic_ml.csv"
    if not os.path.exists(data_path):
        from generate_synthetic_training_data import generate_dataset
        df = generate_dataset(output_path=data_path)
    else:
        df = pd.read_csv(data_path)

    df["timestamp"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values("timestamp").reset_index(drop=True)

    target_col = "arrival_delay_minutes"
    
    # Chronological Split (70% train, 15% val, 15% test)
    n = len(df)
    train_end = int(n * 0.70)
    val_end = int(n * 0.85)

    train_df = df.iloc[:train_end]
    val_df = df.iloc[train_end:val_end]
    test_df = df.iloc[val_end:]

    print(f"Dataset split: Train={len(train_df)}, Val={len(val_df)}, Test={len(test_df)}")

    cat_features = ["train_type", "station_code", "train_number"]
    num_features = [
        "hour", "day_of_week", "is_weekend", "is_peak",
        "temperature_c", "rainfall_mm", "is_wet_rail", "signal_hold",
        "prior_delay_minutes"
    ]
    feature_cols = cat_features + num_features

    X_train, y_train = train_df[feature_cols], train_df[target_col]
    X_val, y_val = val_df[feature_cols], val_df[target_col]
    X_test, y_test = test_df[feature_cols], test_df[target_col]

    # Preprocessor
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), cat_features),
            ("num", StandardScaler(), num_features)
        ]
    )

    # 1. Baseline Model
    baseline = DummyRegressor(strategy="median")
    baseline.fit(X_train, y_train)
    base_preds = baseline.predict(X_test)
    base_mae = mean_absolute_error(y_test, base_preds)
    base_rmse = root_mean_squared_error(y_test, base_preds)
    base_r2 = r2_score(y_test, base_preds)
    print(f"Baseline (Median) -> MAE: {base_mae:.2f}, RMSE: {base_rmse:.2f}, R2: {base_r2:.3f}")

    # 2. Random Forest Regressor
    rf_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", RandomForestRegressor(n_estimators=80, max_depth=14, random_state=42, n_jobs=-1))
    ])
    rf_pipeline.fit(X_train, y_train)
    rf_preds = rf_pipeline.predict(X_test)
    rf_mae = mean_absolute_error(y_test, rf_preds)
    rf_rmse = root_mean_squared_error(y_test, rf_preds)
    rf_r2 = r2_score(y_test, rf_preds)
    print(f"Random Forest     -> MAE: {rf_mae:.2f}, RMSE: {rf_rmse:.2f}, R2: {rf_r2:.3f}")

    # 3. XGBoost Regressor
    xgb_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", xgb.XGBRegressor(n_estimators=100, max_depth=6, learning_rate=0.08, random_state=42))
    ])
    xgb_pipeline.fit(X_train, y_train)
    xgb_preds = xgb_pipeline.predict(X_test)
    xgb_mae = mean_absolute_error(y_test, xgb_preds)
    xgb_rmse = root_mean_squared_error(y_test, xgb_preds)
    xgb_r2 = r2_score(y_test, xgb_preds)
    print(f"XGBoost           -> MAE: {xgb_mae:.2f}, RMSE: {xgb_rmse:.2f}, R2: {xgb_r2:.3f}")

    # Select best model (XGBoost typically has lowest MAE/RMSE here)
    best_pipeline = xgb_pipeline if xgb_mae <= rf_mae else rf_pipeline
    best_name = "XGBoost Regressor" if xgb_mae <= rf_mae else "Random Forest Regressor"

    # Persist artifact
    artifacts_dir = "backend/artifacts/models"
    os.makedirs(artifacts_dir, exist_ok=True)
    model_path = os.path.join(artifacts_dir, "arrival_delay_model_v1.joblib")
    joblib.dump(best_pipeline, model_path)

    metadata = {
        "model_name": "Arrival Delay Predictor",
        "algorithm": best_name,
        "target": "arrival_delay_minutes",
        "version": "v1.0.0",
        "is_synthetic_demo": True,
        "disclaimer": "Trained on synthetic demonstration data. Not real railway telemetry.",
        "metrics": {
            "baseline": {"mae": round(base_mae, 3), "rmse": round(base_rmse, 3), "r2": round(base_r2, 3)},
            "random_forest": {"mae": round(rf_mae, 3), "rmse": round(rf_rmse, 3), "r2": round(rf_r2, 3)},
            "xgboost": {"mae": round(xgb_mae, 3), "rmse": round(xgb_rmse, 3), "r2": round(xgb_r2, 3)},
        },
        "features": {
            "categorical": cat_features,
            "numerical": num_features
        }
    }

    meta_path = os.path.join(artifacts_dir, "arrival_delay_model_v1_meta.json")
    with open(meta_path, "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"✓ Saved arrival model to {model_path} and metadata to {meta_path}")
    return metadata

if __name__ == "__main__":
    train_arrival_model()
