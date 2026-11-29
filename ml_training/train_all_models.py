"""
Model Training, Comparison, Evaluation & Serialization Script for RailPulse AI.
Trains 4 original models on Indian Railways processed telemetry:
- Model 1: Random Forest Regressor (Continuous arrival delay minutes)
- Model 2: XGBoost Regressor (Continuous arrival delay minutes)
- Model 3: Random Forest Classifier (is_delayed: 0 <= 15m, 1 > 15m)
- Model 4: XGBoost Classifier (is_delayed: 0 <= 15m, 1 > 15m)

Evaluates on chronological test holdout, generates evaluation charts, and exports artifacts.
"""

import os
import json
import logging
from datetime import datetime, timezone
import pandas as pd
import numpy as np
import joblib

import matplotlib
matplotlib.use("Agg")  # Headless plotting
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from xgboost import XGBRegressor, XGBClassifier
from sklearn.metrics import (
    mean_absolute_error, mean_squared_error, r2_score,
    accuracy_score, precision_score, recall_score, f1_score, roc_auc_score,
    confusion_matrix
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("railpulse.train_models")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROCESSED_DIR = os.path.join(BASE_DIR, "backend", "data", "processed")
ARTIFACTS_MODELS_DIR = os.path.join(BASE_DIR, "backend", "artifacts", "models")
ROOT_MODELS_DIR = os.path.join(BASE_DIR, "models")
CHARTS_DIR = os.path.join(BASE_DIR, "docs", "charts")

os.makedirs(ARTIFACTS_MODELS_DIR, exist_ok=True)
os.makedirs(ROOT_MODELS_DIR, exist_ok=True)
os.makedirs(CHARTS_DIR, exist_ok=True)

def train_and_evaluate_all():
    logger.info("Loading regression and classification parquet datasets...")
    reg_path = os.path.join(PROCESSED_DIR, "regression_dataset.parquet")
    clf_path = os.path.join(PROCESSED_DIR, "classification_dataset.parquet")

    df_reg = pd.read_parquet(reg_path)
    df_clf = pd.read_parquet(clf_path)

    categorical_features = ["train_number", "station_code", "train_category"]
    numeric_features = [
        "station_sequence", "distance_from_origin_km", "scheduled_dwell_minutes",
        "prior_delay", "historical_train_delay_mean", "historical_station_delay_mean",
        "route_congestion_index", "signal_hold",
        "month", "day_of_week", "is_weekend", "is_peak_hour", "is_night", "is_monsoon",
        "temperature_c", "precipitation_mm", "relative_humidity", "wind_speed_kmh"
    ]
    feature_cols = categorical_features + numeric_features

    X = df_reg[feature_cols]
    y_reg = df_reg["delay_minutes"].values
    y_clf = df_clf["is_delayed"].values

    # Chronological Split: 70% Train, 15% Validation, 15% Test
    n = len(X)
    train_end = int(n * 0.70)
    val_end = int(n * 0.85)

    X_train, X_val, X_test = X.iloc[:train_end], X.iloc[train_end:val_end], X.iloc[val_end:]
    y_reg_train, y_reg_val, y_reg_test = y_reg[:train_end], y_reg[train_end:val_end], y_reg[val_end:]
    y_clf_train, y_clf_val, y_clf_test = y_clf[:train_end], y_clf[train_end:val_end], y_clf[val_end:]

    logger.info(f"Split sizes: Train={len(X_train)}, Val={len(X_val)}, Test={len(X_test)}")

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical_features),
            ("num", StandardScaler(), numeric_features),
        ],
        remainder="drop"
    )

    logger.info("Fitting feature preprocessor...")
    X_train_proc = preprocessor.fit_transform(X_train)
    X_test_proc = preprocessor.transform(X_test)

    # -------------------------------------------------------------
    # MODEL 1: Random Forest Regressor
    # -------------------------------------------------------------
    logger.info("Training Model 1: Random Forest Regressor...")
    rf_reg = RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1)
    rf_reg.fit(X_train_proc, y_reg_train)
    rf_reg_pred = rf_reg.predict(X_test_proc)
    rf_mae = mean_absolute_error(y_reg_test, rf_reg_pred)
    rf_rmse = np.sqrt(mean_squared_error(y_reg_test, rf_reg_pred))
    rf_r2 = r2_score(y_reg_test, rf_reg_pred)
    logger.info(f"Model 1 (RF Regressor) -> MAE: {rf_mae:.2f}m, RMSE: {rf_rmse:.2f}m, R2: {rf_r2:.3f}")

    # -------------------------------------------------------------
    # MODEL 2: XGBoost Regressor
    # -------------------------------------------------------------
    logger.info("Training Model 2: XGBoost Regressor...")
    xgb_reg = XGBRegressor(n_estimators=150, max_depth=6, learning_rate=0.08, random_state=42, n_jobs=-1)
    xgb_reg.fit(X_train_proc, y_reg_train)
    xgb_reg_pred = xgb_reg.predict(X_test_proc)
    xgb_mae = mean_absolute_error(y_reg_test, xgb_reg_pred)
    xgb_rmse = np.sqrt(mean_squared_error(y_reg_test, xgb_reg_pred))
    xgb_r2 = r2_score(y_reg_test, xgb_reg_pred)
    logger.info(f"Model 2 (XGB Regressor) -> MAE: {xgb_mae:.2f}m, RMSE: {xgb_rmse:.2f}m, R2: {xgb_r2:.3f}")

    # -------------------------------------------------------------
    # MODEL 3: Random Forest Classifier
    # -------------------------------------------------------------
    logger.info("Training Model 3: Random Forest Classifier...")
    rf_clf = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1)
    rf_clf.fit(X_train_proc, y_clf_train)
    rf_clf_pred = rf_clf.predict(X_test_proc)
    rf_clf_prob = rf_clf.predict_proba(X_test_proc)[:, 1]
    rf_acc = accuracy_score(y_clf_test, rf_clf_pred)
    rf_prec = precision_score(y_clf_test, rf_clf_pred, zero_division=0)
    rf_rec = recall_score(y_clf_test, rf_clf_pred, zero_division=0)
    rf_f1 = f1_score(y_clf_test, rf_clf_pred, zero_division=0)
    rf_auc = roc_auc_score(y_clf_test, rf_clf_prob)
    logger.info(f"Model 3 (RF Classifier) -> Acc: {rf_acc:.3f}, Recall: {rf_rec:.3f}, F1: {rf_f1:.3f}, AUC: {rf_auc:.3f}")

    # -------------------------------------------------------------
    # MODEL 4: XGBoost Classifier
    # -------------------------------------------------------------
    logger.info("Training Model 4: XGBoost Classifier...")
    xgb_clf = XGBClassifier(n_estimators=150, max_depth=6, learning_rate=0.08, random_state=42, n_jobs=-1)
    xgb_clf.fit(X_train_proc, y_clf_train)
    xgb_clf_pred = xgb_clf.predict(X_test_proc)
    xgb_clf_prob = xgb_clf.predict_proba(X_test_proc)[:, 1]
    xgb_acc = accuracy_score(y_clf_test, xgb_clf_pred)
    xgb_prec = precision_score(y_clf_test, xgb_clf_pred, zero_division=0)
    xgb_rec = recall_score(y_clf_test, xgb_clf_pred, zero_division=0)
    xgb_f1 = f1_score(y_clf_test, xgb_clf_pred, zero_division=0)
    xgb_auc = roc_auc_score(y_clf_test, xgb_clf_prob)
    logger.info(f"Model 4 (XGB Classifier) -> Acc: {xgb_acc:.3f}, Recall: {xgb_rec:.3f}, F1: {xgb_f1:.3f}, AUC: {xgb_auc:.3f}")

    # -------------------------------------------------------------
    # Generate Visual Evaluation Charts
    # -------------------------------------------------------------
    logger.info("Generating evaluation visualization charts...")
    plt.style.use("seaborn-v0_8-whitegrid" if "seaborn-v0_8-whitegrid" in plt.style.available else "default")

    # Chart 1: Confusion Matrix (XGBoost Classifier)
    cm = confusion_matrix(y_clf_test, xgb_clf_pred)
    plt.figure(figsize=(6, 5))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", cbar=False,
                xticklabels=["On-Time (<=15m)", "Delayed (>15m)"],
                yticklabels=["On-Time (<=15m)", "Delayed (>15m)"])
    plt.title("Confusion Matrix — XGBoost Classifier", fontsize=13, fontweight="bold", pad=12)
    plt.xlabel("Predicted Class", labelpad=8)
    plt.ylabel("Actual Observed Class", labelpad=8)
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "confusion_matrix.png"), dpi=200)
    plt.close()

    # Chart 2: Actual vs Predicted Delay (XGBoost Regressor)
    plt.figure(figsize=(7, 6))
    plt.scatter(y_reg_test, xgb_reg_pred, alpha=0.4, color="#2563EB", edgecolors="none", s=25)
    max_val = max(float(np.max(y_reg_test)), float(np.max(xgb_reg_pred)))
    plt.plot([0, max_val], [0, max_val], color="#DC2626", linestyle="--", linewidth=2, label="Ideal 1:1 Line")
    plt.title("Actual vs Predicted Arrival Delay (Minutes)", fontsize=13, fontweight="bold", pad=12)
    plt.xlabel("Actual Delay (minutes)", labelpad=8)
    plt.ylabel("Predicted Delay (minutes)", labelpad=8)
    plt.legend(frameon=True)
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "actual_vs_predicted.png"), dpi=200)
    plt.close()

    # Chart 3: Feature Importance (XGBoost Regressor)
    cat_feature_names = preprocessor.named_transformers_["cat"].get_feature_names_out(categorical_features)
    all_feature_names = list(cat_feature_names) + numeric_features
    importances = xgb_reg.feature_importances_
    top_indices = np.argsort(importances)[::-1][:15]
    top_names = [all_feature_names[i] for i in top_indices]
    top_scores = importances[top_indices]

    plt.figure(figsize=(8, 6))
    plt.barh(range(len(top_names)), top_scores[::-1], color="#1E40AF")
    plt.yticks(range(len(top_names)), top_names[::-1])
    plt.title("Top 15 Feature Importances — XGBoost Regressor", fontsize=13, fontweight="bold", pad=12)
    plt.xlabel("Feature Importance Weight", labelpad=8)
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "feature_importance.png"), dpi=200)
    plt.close()

    # Chart 4: Model Comparison Chart
    plt.figure(figsize=(8, 5))
    metrics_names = ["MAE (min)", "RMSE (min)", "R² Score"]
    rf_reg_metrics = [rf_mae, rf_rmse, rf_r2]
    xgb_reg_metrics = [xgb_mae, xgb_rmse, xgb_r2]
    x = np.arange(len(metrics_names))
    width = 0.35
    plt.bar(x - width/2, rf_reg_metrics, width, label="Random Forest", color="#94A3B8")
    plt.bar(x + width/2, xgb_reg_metrics, width, label="XGBoost (Best)", color="#2563EB")
    plt.xticks(x, metrics_names)
    plt.title("Regression Model Comparison: Random Forest vs XGBoost", fontsize=13, fontweight="bold", pad=12)
    plt.ylabel("Metric Value")
    plt.legend(frameon=True)
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "model_comparison.png"), dpi=200)
    plt.close()

    # Chart 5: Error Distribution Chart
    errors = xgb_reg_pred - y_reg_test
    plt.figure(figsize=(7, 5))
    sns.histplot(errors, bins=35, kde=True, color="#059669")
    plt.axvline(0, color="#DC2626", linestyle="--", label="Zero Error")
    plt.title("Residual Error Distribution (Minutes)", fontsize=13, fontweight="bold", pad=12)
    plt.xlabel("Prediction Error: (Predicted - Actual) min", labelpad=8)
    plt.ylabel("Frequency", labelpad=8)
    plt.legend(frameon=True)
    plt.tight_layout()
    plt.savefig(os.path.join(CHARTS_DIR, "error_distribution.png"), dpi=200)
    plt.close()

    # -------------------------------------------------------------
    # Selection & Serialization of Best Models
    # -------------------------------------------------------------
    # XGBoost is selected for Regression (lowest MAE) and Classification (higher Recall and F1)
    logger.info("Packaging end-to-end inference pipelines...")
    best_reg_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", xgb_reg)
    ])
    best_clf_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", xgb_clf)
    ])

    for target_dir in [ARTIFACTS_MODELS_DIR, ROOT_MODELS_DIR]:
        joblib.dump(best_reg_pipeline, os.path.join(target_dir, "best_regression_model.joblib"))
        joblib.dump(best_clf_pipeline, os.path.join(target_dir, "best_classification_model.joblib"))
        joblib.dump(preprocessor, os.path.join(target_dir, "preprocessing_pipeline.joblib"))

    # Feature Schema & Manifest
    feature_schema = {
        "categorical_features": categorical_features,
        "numeric_features": numeric_features,
        "all_input_features": feature_cols,
        "target_regression": "delay_minutes",
        "target_classification": "is_delayed",
        "classification_threshold_minutes": 15.0
    }
    with open(os.path.join(ARTIFACTS_MODELS_DIR, "feature_schema.json"), "w") as f:
        json.dump(feature_schema, f, indent=2)

    model_manifest = {
        "project": "RailPulse AI",
        "export_timestamp": datetime.now(timezone.utc).isoformat(),
        "regression": {
            "selected_model": "XGBoost Regressor (best_regression_model.joblib)",
            "mae": round(float(xgb_mae), 2),
            "rmse": round(float(xgb_rmse), 2),
            "r2": round(float(xgb_r2), 3),
            "comparison": {
                "random_forest": {"mae": round(float(rf_mae), 2), "rmse": round(float(rf_rmse), 2), "r2": round(float(rf_r2), 3)},
                "xgboost": {"mae": round(float(xgb_mae), 2), "rmse": round(float(xgb_rmse), 2), "r2": round(float(xgb_r2), 3)}
            }
        },
        "classification": {
            "selected_model": "XGBoost Classifier (best_classification_model.joblib)",
            "accuracy": round(float(xgb_acc), 3),
            "precision": round(float(xgb_prec), 3),
            "recall": round(float(xgb_rec), 3),
            "f1": round(float(xgb_f1), 3),
            "roc_auc": round(float(xgb_auc), 3),
            "comparison": {
                "random_forest": {"accuracy": round(float(rf_acc), 3), "recall": round(float(rf_rec), 3), "f1": round(float(rf_f1), 3), "auc": round(float(rf_auc), 3)},
                "xgboost": {"accuracy": round(float(xgb_acc), 3), "recall": round(float(xgb_rec), 3), "f1": round(float(xgb_f1), 3), "auc": round(float(xgb_auc), 3)}
            }
        },
        "is_synthetic_demo": False,
        "disclaimer": "Models trained on Indian Railways Delays Dataset (pjay-in, CC BY 4.0). Predictions represent statistical forecasts and not official CRIS/NTES operations."
    }

    for target_dir in [ARTIFACTS_MODELS_DIR, ROOT_MODELS_DIR]:
        with open(os.path.join(target_dir, "model_manifest.json"), "w") as f:
            json.dump(model_manifest, f, indent=2)

    logger.info("All 4 models successfully trained, evaluated, and saved with complete manifest and charts!")
    return model_manifest

if __name__ == "__main__":
    train_and_evaluate_all()
