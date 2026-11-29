# RailPulse AI — Comprehensive Integration Audit Report (`INTEGRATION_AUDIT.md`)

**Date**: November 25, 2026  
**Auditor**: Senior Systems Architect & Full-Stack Integration Engineer  
**Project**: RailPulse AI — AI-Based Railway Delay Prediction and Passenger Information System  
**Corridor Focus**: Southern Railway (SR) Chennai Division Corridor (*MAS / MS – TBM – CGL – MDU*)  

---

## 1. Existing Frontend Architecture

### Technology Stack
- **Framework**: React 18.3.1 with Vite 6.0
- **Styling**: Tailwind CSS 3.4.16 with PostCSS and Autoprefixer
- **Icons**: Lucide React 0.468.0
- **Visualizations**: Recharts 2.15.0
- **HTTP Client**: Axios 1.7.9
- **Routing**: React Router DOM 7.0.2

### Component & Page Hierarchy
```text
src/
├── App.jsx                       # Route definitions (/dashboard, /monitoring, /trains/:id, /predict, /alerts, /analytics, /data-management)
├── index.css                     # Tailwind imports and root font variables
├── main.jsx                      # React DOM root render
├── components/
│   ├── common/
│   │   ├── CorridorBar.jsx       # Sectional corridor schematic (MAS -> MS -> TBM -> CGL -> MDU)
│   │   ├── StatCard.jsx          # KPI card tile with trend indicator
│   │   └── StatusBadge.jsx       # Delay status pill (On-Time, Delayed, Severe)
│   ├── dashboard/
│   │   └── CorridorBar.jsx       # Multi-track section occupancy visualizer
│   └── layout/
│       ├── AppLayout.jsx         # Persistent outer layout wrapper (Sidebar + Header + Main outlet)
│       ├── Header.jsx            # Top operations bar, search input, status indicator, notification bell
│       └── Sidebar.jsx           # Vertical navigation menu with route highlighting
├── pages/
│   ├── LandingPage.jsx           # Public portal with feature showcases and route entrance
│   ├── Dashboard.jsx             # Operations command console (KPIs, bottleneck alerts, hourly charts)
│   ├── TrainMonitoring.jsx       # Train search and filterable corridor fleet list
│   ├── TrainDetails.jsx          # Station-by-station timeline, speed, bottleneck factors
│   ├── PredictionPage.jsx        # AI delay forecast form, probabilities, feature contributions
│   ├── AlertsPage.jsx            # Advisory broadcast feed and subscriber management
│   ├── AnalyticsPage.jsx         # Corridor punctuality, delay trends, station congestion
│   └── DataManagement.jsx        # Dataset sync, model metrics, retraining simulator
├── services/
│   └── api.js                    # Monolithic Axios client configuration with mock fallbacks
└── utils/
    └── mockData.js               # Offline mock telemetry datasets for demo fallback
```

---

## 2. Existing Backend Architecture

### Technology Stack
- **Framework**: FastAPI 0.115.11 (Asynchronous Python 3.11+ / 3.13)
- **ASGI Server**: Uvicorn with structured logging
- **ORM**: SQLAlchemy 2.0.38 (Declarative Base, async-capable thread-safe pooling)
- **Database Driver**: `psycopg` 3.2.5 (C-accelerated connection pooling)
- **Migrations**: Alembic 1.15.1
- **Validation**: Pydantic v2.10.6
- **Security**: JWT (`python-jose` 3.5.0) + Bcrypt password hashing (`passlib` 1.7.4 / `bcrypt` 4.3.0)
- **Machine Learning**: `scikit-learn` 1.6.1 + `xgboost` 2.1.4 + `joblib` 1.4.2

### Backend Layout
```text
backend/
├── app/
│   ├── main.py                   # FastAPI app instance, CORS middleware, lifespan events
│   ├── api/
│   │   ├── deps.py               # Dependency injection (get_db, get_current_user, get_current_active_admin)
│   │   ├── compat/
│   │   │   └── legacy.py         # Routes under /api/* for backward compatibility with frontend
│   │   └── v1/
│   │       ├── api.py            # Central router mounting all /api/v1/* subrouters
│   │       └── endpoints/
│   │           ├── admin.py      # Users audit, model stats, CSV dataset import
│   │           ├── alerts.py     # Subscriptions CRUD, notifications, delay evaluation
│   │           ├── auth.py       # Passenger register, login, OAuth2 token, me
│   │           ├── health.py     # Service health, readiness, integration probe
│   │           ├── ml.py         # ML health, model metadata, predict delay, predict status, predict both
│   │           ├── predictions.py# Domain predictions, historical predictions log
│   │           ├── routes.py     # Train journey route search (origin -> destination)
│   │           ├── schedules.py  # Station timetable CRUD
│   │           ├── stations.py   # Station junctions list and admin create
│   │           └── trains.py     # Monitored fleet list, details, admin train create/update
│   ├── core/
│   │   ├── config.py             # Settings (BaseSettings) with typed env variables & validators
│   │   ├── database.py           # Engine initialization (pool_size=10, max_overflow=20)
│   │   └── security.py           # Password hashing & JWT generation/decoding
│   ├── integrations/             # Adapters: weather_adapter, railway_adapter, notification_adapter
│   ├── middleware/               # logging_middleware (structured access log & timing)
│   ├── ml/
│   │   └── predictor.py          # DelayPredictor class
│   ├── models/                   # 12 SQLAlchemy ORM models
│   ├── repositories/             # Repository layer for DB CRUD operations
│   ├── schemas/                  # Pydantic v2 schemas (alert, import_job, ml, prediction, route, schedule, station, train, user)
│   └── services/                 # Business logic: auth, train, prediction, alert, import, ml
├── artifacts/models/             # Persisted models, manifest, and schema
├── data/                         # CSV and Parquet datasets (raw and processed)
├── migrations/                   # Alembic version files
└── tests/                        # 7 test modules (40 automated tests)
```

---

## 3. Existing Database Schema

PostgreSQL 17 contains 12 relational tables managed via Alembic (`35b031d24877_initial_railpulse_schema.py`):

1. **`users`**: `id` (PK), `email` (Unique, indexed), `hashed_password`, `full_name`, `role` (`admin`/`passenger`), `is_active`, `is_superuser`, `created_at`, `updated_at`.
2. **`stations`**: `id` (PK), `code` (Unique, indexed, e.g. MAS, MS, TBM, CGL), `name`, `division`, `zone`, `latitude`, `longitude`, `platform_count`, `created_at`.
3. **`trains`**: `id` (PK), `train_number` (Unique, indexed), `name`, `train_type`, `priority`, `origin_station_id` (FK), `destination_station_id` (FK), `distance_km`, `max_mps`, `coaches_info`, `loco_info`, `route_name`, `is_active`.
4. **`train_routes`**: `id` (PK), `from_station_id` (FK), `to_station_id` (FK), `distance_km`, `typical_speed_mps`, `congestion_index`, `signal_type`.
5. **`schedules`**: `id` (PK), `train_id` (FK), `station_id` (FK), `stop_sequence`, `scheduled_arrival`, `scheduled_departure`, `distance_from_source_km`, `platform_number`, `stop_duration_minutes`.
6. **`historical_delays`**: `id` (PK), `train_id` (FK), `station_id` (FK), `journey_date`, `actual_arrival`, `actual_departure`, `arrival_delay_minutes`, `departure_delay_minutes`, `source_type`.
7. **`weather_observations`**: `id` (PK), `station_id` (FK), `observation_time`, `temperature_c`, `precipitation_mm`, `relative_humidity`, `wind_speed_kmh`, `weather_condition`.
8. **`prediction_model_versions`**: `id` (PK), `model_name`, `version`, `model_type`, `mae`, `rmse`, `r2_score`, `hyperparameters`, `is_active`, `artifact_path`.
9. **`predictions`**: `id` (PK), `train_id` (FK), `user_id` (FK, nullable), `predicted_arrival_delay_minutes`, `predicted_departure_delay_minutes`, `classification`, `confidence_score`, `recommended_dispatch_action`, `feature_contributions_json`, `is_synthetic_demo`.
10. **`alert_subscriptions`**: `id` (PK), `user_id` (FK), `train_id` (FK), `station_id` (FK, nullable), `delay_threshold_minutes`, `notification_channel`, `is_active`.
11. **`notification_logs`**: `id` (PK), `user_id` (FK), `train_id` (FK), `channel`, `title`, `message`, `status`, `sent_at`.
12. **`data_import_jobs`**: `id` (PK), `file_name`, `file_type`, `total_rows`, `imported_rows`, `failed_rows`, `status`, `error_log`, `imported_by_user_id` (FK).

---

## 4. Machine Learning Models & Feature Requirements

### Located Model Artifacts (`backend/artifacts/models/` and `models/`)
1. **`best_regression_model.joblib`**: Scikit-learn Pipeline (ColumnTransformer + XGBoost Regressor). Target: `delay_minutes` (MAE: 1.48 min, R²: 0.939).
2. **`best_classification_model.joblib`**: Scikit-learn Pipeline (ColumnTransformer + XGBoost Classifier). Target: `is_delayed` (Recall: 82.6%, ROC-AUC: 0.981).
3. **`preprocessing_pipeline.joblib`**: Fitted OneHotEncoder for categoricals + StandardScaler for numeric signals.
4. **`arrival_delay_model_v1.joblib`** & **`departure_delay_model_v1.joblib`**: Section-specific delay forecasters.
5. **`model_manifest.json`** & **`feature_schema.json`**: Model lineage and feature definitions.

### Expected Feature Schema (`feature_schema.json`)
The model expects exactly the following 21 features in training order:
- **Categorical Features** (3): `train_number`, `station_code`, `train_category`
- **Numeric Features** (18): `station_sequence`, `distance_from_origin_km`, `scheduled_dwell_minutes`, `prior_delay`, `historical_train_delay_mean`, `historical_station_delay_mean`, `route_congestion_index`, `signal_hold`, `month`, `day_of_week`, `is_weekend`, `is_peak_hour`, `is_night`, `is_monsoon`, `temperature_c`, `precipitation_mm`, `relative_humidity`, `wind_speed_kmh`

---

## 5. Existing API Endpoints Catalog

| Prefix | Endpoint | Method | Description |
|:---|:---|:---:|:---|
| `/api/v1/auth` | `/register`, `/login`, `/token`, `/me` | POST, GET | Passenger registration, JWT authentication, user profile |
| `/api/v1/trains` | `/`, `/{train_number}` | GET, POST, PUT | Monitored fleet list, station stops timeline, CRUD |
| `/api/v1/stations`| `/`, `/` | GET, POST | Station hubs list, admin station registration |
| `/api/v1/schedules`| `/train/{train_number}`, `/{id}` | GET, POST, PUT, DELETE | Timetable stops CRUD |
| `/api/v1/routes` | `/search` | GET | Journey route search between stations |
| `/api/v1/predictions`| `/arrival`, `/departure`, `/both`, `/history`, `/{id}` | POST, GET | Historical prediction logs, dual predictions |
| `/api/v1/alerts` | `/subscriptions`, `/notifications`, `/evaluate` | POST, GET, DELETE | Delay alerts, dispatch advisory notifications |
| `/api/v1/ml` | `/health`, `/models`, `/predict/delay`, `/predict/status`, `/predict/both` | GET, POST | Production ML inference engine endpoints |
| `/api/v1/admin` | `/users`, `/predictions`, `/models`, `/import/csv`, `/import/jobs` | GET, POST | Administration, audit trail, dataset ingestion |
| `/api/v1` | `/health`, `/ready`, `/integrations/status` | GET | Operational uptime and readiness probes |
| `/api` (Legacy) | `/dashboard/stats`, `/trains`, `/predict`, `/alerts`, `/analytics`, `/datasets` | GET, POST | Legacy endpoints matching initial React prototypes |

---

## 6. Integration Gaps Identified

1. **Frontend API Layer Monolith**:
   - `src/services/api.js` currently bundles every request in a single file, mixing legacy `/api` fallback paths with partial `/api/v1` calls.
   - Requirement: Split into modular domain services under `src/services/` (`authService.js`, `dashboardService.js`, `trainService.js`, `stationService.js`, `predictionService.js`, `alertService.js`, `notificationService.js`) and expose unified functions.
2. **URL Route Prefix Divergence**:
   - Some frontend components call `/api/dashboard/stats`, while others call `/api/v1/trains`.
   - Solution: Expose `/api/v1/dashboard/stats`, `/api/v1/analytics`, `/api/v1/datasets`, `/api/v1/alerts/broadcast`, and `/api/v1/alerts/{id}/acknowledge` directly on `/api/v1`, while keeping `/api` alias active for backward compatibility.
3. **Frontend Mock Fallback Reliance**:
   - `Dashboard.jsx`, `TrainMonitoring.jsx`, and `PredictionPage.jsx` had fallback clauses to `mockData.js`. If the backend was not reachable or had slight key differences, it silently fell back to mock data.
   - Solution: Connect real PostgreSQL and ML API data, render actual backend statistics, and display clean loading/error states.
4. **ML Service Architecture**:
   - The ML service was implemented across `predictor.py` and `ml_service.py`.
   - Requirement: Standardize into clean modular components in `backend/app/ml/`:
     - `model_loader.py` (singleton startup loader)
     - `feature_builder.py` (strict feature matrix construction without target leakage)
     - `model_registry.py` (metadata, versioning, performance metrics)
     - `prediction_service.py` (high-level orchestration and persistence)
5. **Auth Token Management**:
   - JWT tokens stored in `localStorage` as `railpulse_token`, but no automatic header injection on some Axios calls, and no automatic redirection on 401 Unauthorized responses.
   - Solution: Centralized Axios interceptor in `api.js` with 401 token expiry handling.

---

## 7. Files Requiring Modification or Creation

### Frontend Files
- Create `src/services/authService.js`
- Create `src/services/dashboardService.js`
- Create `src/services/trainService.js`
- Create `src/services/stationService.js`
- Create `src/services/predictionService.js`
- Create `src/services/alertService.js`
- Create `src/services/notificationService.js`
- Update `src/services/api.js` (Centralized Axios client & unified exports)
- Update `src/pages/Dashboard.jsx` (Real DB stats, real delayed count, real active alerts)
- Update `src/pages/TrainMonitoring.jsx` (Real PostgreSQL trains list, search & filters)
- Update `src/pages/TrainDetails.jsx` (Real schedule timeline from `/api/v1/trains/{train_number}`)
- Update `src/pages/PredictionPage.jsx` (Real station dropdowns, real `/api/v1/ml/predict/both` submission, real feature contributions)
- Update `src/pages/AlertsPage.jsx` (Real alert subscriptions and notification logs)
- Update `src/pages/DataManagement.jsx` (Real ML model metadata from `/api/v1/ml/models`)
- Update `src/components/layout/Header.jsx` (Real-time ML health status probe & unread notification counter)

### Backend Files
- Create `backend/app/ml/model_loader.py`
- Create `backend/app/ml/feature_builder.py`
- Create `backend/app/ml/model_registry.py`
- Create `backend/app/ml/prediction_service.py`
- Update `backend/app/api/v1/endpoints/dashboard.py` (Mount `/api/v1/dashboard/stats`, `/analytics`, `/datasets`)
- Update `backend/app/api/v1/api.py` (Register dashboard and analytics routers)
- Update `backend/tests/test_ml_pipeline_and_endpoints.py` (Add E2E integration test cases)

---

## 8. Potential Security & Operational Vulnerabilities Audited

1. **JWT Secret Key Fallback**: The development fallback key in `config.py` is documented for dev/test only. In production, `SECRET_KEY` must be set via environment variable.
2. **Untrusted Deserialization**: All `.joblib` loading is strictly restricted to locally trained files inside `backend/artifacts/models/`. No client-supplied pickle bytes are ever loaded.
3. **Target Leakage**: Preprocessing strictly prevents using actual arrival/departure timestamps or future station records.
4. **CORS Policy**: CORS origins are restricted to `http://localhost:5173`, `http://127.0.0.1:5173`, and production domains.
5. **SQL Injection**: Prevented by parameterized queries in SQLAlchemy 2.0.
