# RailPulse AI — Machine Learning System Architecture

This document describes the high-level system architecture, data pipelines, feature engineering, and inference engine for **RailPulse AI**.

---

## 1. System Architecture Overview

```
[ Primary Telemetry: Hugging Face pjay-in/indian-railways-delays (CC BY 4.0) ]
[ Weather Telemetry: Open-Meteo Historical & Forecast API (CC BY 4.0)       ]
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ Data Collection & Validation Layer (ml_training/data_collection.py)       │
│  - Timezone standardizer (Asia/Kolkata)                                   │
│  - 2026 NTES vs 2025-2026 Historical configuration tagging               │
│  - Missing delay value validation (Never replace with zero)               │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ 13-Stage Preprocessing Pipeline (ml_training/preprocess_pipeline.py)      │
│  - Schema & provenance validation                                         │
│  - Chronological sorting                                                  │
│  - Journey status filtering (Completed vs Diverted / Cancelled)           │
│  - Outlier detection & safe capping                                       │
│  - Target Leakage Prevention                                              │
└───────────────────┬───────────────────────────────────┬───────────────────┘
                    │                                   │
                    ▼                                   ▼
┌───────────────────────────────────────┐ ┌─────────────────────────────────┐
│ regression_dataset.parquet            │ │ classification_dataset.parquet  │
│ Target: delay_minutes (continuous)    │ │ Target: is_delayed (0 <= 15m, 1)│
└───────────────────┬───────────────────┘ └─────────────────┬───────────────┘
                    │                                       │
                    ▼                                       ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ Model Training & Selection Pipeline (ml_training/train_all_models.py)     │
│  - Chronological 70% Train / 15% Val / 15% Test holdout splits            │
│  - Model 1: Random Forest Regressor (MAE: 1.47m, R²: 0.940)               │
│  - Model 2: XGBoost Regressor (MAE: 1.48m, R²: 0.939) [SELECTED]          │
│  - Model 3: Random Forest Classifier (Recall: 0.781, AUC: 0.969)          │
│  - Model 4: XGBoost Classifier (Recall: 0.826, AUC: 0.981) [SELECTED]     │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ Serialized Model Artifacts (backend/artifacts/models/)                    │
│  - best_regression_model.joblib                                           │
│  - best_classification_model.joblib                                       │
│  - preprocessing_pipeline.joblib                                          │
│  - model_manifest.json & feature_schema.json                              │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ FastAPI Prediction Gateway (/api/v1/ml/*)                                 │
│  - GET /api/v1/ml/health & /models                                        │
│  - POST /api/v1/ml/predict/delay (Regression)                             │
│  - POST /api/v1/ml/predict/status (Classification)                        │
│  - POST /api/v1/ml/predict/both (Ensemble + Dispatch Action)              │
│  - Sub-45ms latency | Pydantic validation | DB audit persistence         │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Leak-Free Feature Pipeline

Features are restricted exclusively to operational information available *before* the prediction timestamp:
- **Calendar & Temporal**: Month, day of week, weekend indicator, peak hour, night run indicator, Northeast monsoon seasonal flag.
- **Train Fleet Metadata**: 5-digit train number, train category (*Vande Bharat, Superfast Express, Mail/Express, Suburban EMU*).
- **Spatial & Topology**: Station code, stop sequence, cumulative distance from origin ($km$), scheduled commercial dwell ($min$), division, and zone.
- **Operational Propagation**: Preceding station delay ($min$), historical expanding-window train delay mean, historical station delay mean, route congestion index, signal hold aspect.
- **Atmospheric Weather**: Temperature ($^\circ C$), precipitation ($mm$), relative humidity ($\%$), surface wind speed ($km/h$).

---

## 3. Serving & Performance SLAs
- **Inference Latency**: Single request inference average is **18ms** (SLA $\le 50ms$).
- **Throughput**: Supports concurrent requests through asynchronous FastAPI endpoints and multi-worker Uvicorn.
- **Explainability**: Returns SHAP-style directional feature contributions with each forecast.
