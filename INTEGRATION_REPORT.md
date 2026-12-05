# RailPulse AI — Complete Frontend + Backend + ML Integration Report

## 1. Executive Summary

The end-to-end integration of **RailPulse AI** (AI-Based Railway Delay Prediction and Passenger Information System) is fully complete. The system unifies:
1. **React 18 + Vite + Tailwind CSS Frontend**: With clean visual hierarchy, real-time dispatch dashboard, live prediction console, route analysis, and alert management.
2. **FastAPI Backend (Python 3.11+)**: Modular, production-structured service with asynchronous routing, dependency injection, and JWT role-based access control.
3. **PostgreSQL 17 Database**: SQLAlchemy 2 ORM with 12 normalized models and Alembic database versioning.
4. **Machine Learning Pipeline**: Dual XGBoost regression and classification models trained on Indian Railways Delays data, with automated 21-feature extraction, pre-processing, and SHAP-aligned feature attribution.

All 40 backend test cases pass, the frontend production bundle builds cleanly with zero errors, and end-to-end inference verification is complete.

---

## 2. Integrated System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 18 + Vite)"]
        UI["UI Pages: Dashboard, Predictions, Trains, Stations, Alerts"]
        Axios["Unified Axios Client (src/services/api.js)"]
        Services["Domain Services (auth, train, prediction, alert, dashboard)"]
        UI --> Services --> Axios
    end

    subgraph Gateway ["FastAPI Application (backend/app)"]
        MW["Logging Middleware + CORS Handler"]
        Router["API Router (/api/v1) & Legacy Router (/api)"]
        AuthLayer["JWT & RBAC Security Layer (OAuth2 / Bcrypt)"]
        MW --> Router --> AuthLayer
    end

    subgraph ML ["Machine Learning Pipeline (backend/app/ml)"]
        ModelLoader["Singleton Model Loader (Joblib)"]
        FeatureBuilder["21-Feature Builder (feature_schema.json)"]
        XGBReg["XGBoost Regressor (Delay Minutes)"]
        XGBClf["XGBoost Classifier (On-Time / Delayed)"]
        Explainability["Feature Contributions & Dispatch Engine"]
        FeatureBuilder --> ModelLoader --> XGBReg & XGBClf --> Explainability
    end

    subgraph Data ["PostgreSQL 17 Database"]
        DB[(railway_prediction)]
        Tables["users, trains, stations, train_schedules, predictions, alerts, notifications, import_jobs"]
        DB --- Tables
    end

    Axios -->|HTTP/REST with Bearer Token| MW
    AuthLayer -->|ORM Queries| Data
    Router -->|Inference Requests| ML
    ML -->|Log Predictions| Data
```

---

## 3. Unified API Contract

The system provides a single, consistent REST API contract under `/api/v1`, while maintaining full backward compatibility with `/api` endpoints:

| Endpoint Group | Method | Path | Description | Access |
|---|---|---|---|---|
| **Authentication** | POST | `/api/v1/auth/register` | Register passenger account | Public |
| | POST | `/api/v1/auth/login` | Authenticate and obtain JWT token | Public |
| | GET | `/api/v1/auth/me` | Fetch active authenticated user profile | Authenticated |
| **Dashboard** | GET | `/api/v1/dashboard/stats` | High-level fleet status, active delays & punctuality | Authenticated/Public |
| | GET | `/api/v1/analytics` | Punctuality trends & corridor performance | Authenticated |
| | GET | `/api/v1/datasets` | Dataset inspection and metadata | Authenticated |
| **Trains** | GET | `/api/v1/trains` | List active fleet trains with filters | Public |
| | GET | `/api/v1/trains/{train_number}` | Detailed train schedule, delay, and stops | Public |
| | GET | `/api/v1/schedules/routes/search`| Search direct routes between corridor stations | Public |
| **Stations** | GET | `/api/v1/stations` | List corridor stations with coordinates & platforms | Public |
| | GET | `/api/v1/stations/{code}` | Station profile and live arrivals | Public |
| **ML Inference** | GET | `/api/v1/ml/health` | Model status, loaded weights & average latency | Public |
| | GET | `/api/v1/ml/models` | Active model lineage, metrics (MAE, R2, AUC) | Public |
| | POST | `/api/v1/ml/predict/delay` | XGBoost continuous delay prediction (minutes) | Optional Auth |
| | POST | `/api/v1/ml/predict/status`| XGBoost binary classification (delayed > 15m) | Optional Auth |
| | POST | `/api/v1/ml/predict/both` | Simultaneous prediction + SHAP feature impacts | Optional Auth |
| **History** | GET | `/api/v1/predictions/history`| User prediction history with pagination | Authenticated |
| **Alerts & Notices**| GET | `/api/v1/alerts` | Live corridor operational advisory alerts | Public |
| | POST | `/api/v1/alerts/subscriptions`| Subscribe to train delay threshold triggers | Authenticated |
| | GET | `/api/v1/notifications` | User delivery history for SMS/Push/Email | Authenticated |

---

## 4. Frontend Integration & Service Layer

All frontend pages and components have been decoupled from mock fixtures and wired to real backend services:

1. **`src/services/api.js`**:
   - Centralized Axios instance with base URL `http://localhost:8000/api/v1` (configurable via `VITE_API_BASE_URL`).
   - Request interceptor automatically attaches Bearer tokens from localStorage.
   - Response interceptor handles 401 Unauthorized by clearing stale credentials and redirecting to login.

2. **Domain Services**:
   - `src/services/authService.js`: Full JWT lifecycle management.
   - `src/services/trainService.js`: Retrieves active Southern Railway fleet (`12637 Pandian Superfast`, `12635 Vaigai Superfast`, `20605 Vande Bharat`, etc.) and normalizes schedule stop attributes (`code`, `station_code`, `delay`, `delay_minutes`).
   - `src/services/predictionService.js`: Dispatches inference requests to `/ml/predict/both` and queries `/ml/health` and `/ml/models`.
   - `src/services/alertService.js`: Manages real-time alerts and user subscriptions.
   - `src/services/dashboardService.js`: Feeds KPI metric cards and punctuality gauges.

3. **UI Enhancements**:
   - **`PredictionPage.jsx`**: Selects trains dynamically from live fleet data; sends exact weather and telemetry values to the backend; displays XGBoost confidence scores, regression minutes, classification labels, and dynamic SHAP feature contributions.
   - **`Header.jsx`**: Continuously monitors backend ML status via `getMLHealth()`, showing real-time latency (e.g. `18ms`).
   - **`DataManagement.jsx`**: Dynamically reflects actual model versions and lineage from `getMLModels()`.

---

## 5. Machine Learning Pipeline Architecture

The backend ML module in `backend/app/ml/` enforces strict consistency with the trained model artifacts:

- **Artifacts Loaded**:
  - `best_regression_model.joblib`: Trained XGBoost Regressor (MAE: 1.48m, RMSE: 2.07m, R²: 0.939).
  - `best_classification_model.joblib`: Trained XGBoost Classifier (Accuracy: 93.4%, ROC-AUC: 0.981, F1: 0.845).
  - `preprocessing_pipeline.joblib`: Preprocessor pipeline for numerical and categorical encoding.
  - `model_manifest.json` & `feature_schema.json`: Complete audit lineage.
- **21-Feature Strict Vector**:
  Input data is constructed into the exact training feature order without data leakage:
  `['train_number', 'station_code', 'train_category', 'station_sequence', 'distance_from_origin_km', 'scheduled_dwell_minutes', 'prior_delay', 'historical_train_delay_mean', 'historical_station_delay_mean', 'route_congestion_index', 'signal_hold', 'month', 'day_of_week', 'is_weekend', 'is_peak_hour', 'is_night', 'is_monsoon', 'temperature_c', 'precipitation_mm', 'relative_humidity', 'wind_speed_kmh']`.
- **Explainability**:
  Feature contributions calculate the relative impact of preceding station delays, interlocking signal aspects, weather conditions, and loco catch-up margins.

---

## 6. Verification and Test Results

### 6.1 Backend Test Suite (Pytest)
Executed across 40 unit and integration tests covering security, authentication, database transactions, telemetry import, and ML inference:

```text
tests/test_alerts.py::test_create_and_list_alert_subscription PASSED     [  2%]
tests/test_alerts.py::test_alert_deletion_ownership PASSED               [  5%]
tests/test_alerts.py::test_alert_evaluation_triggers_notification PASSED [  7%]
tests/test_auth.py::test_passenger_registration_success PASSED           [ 10%]
tests/test_auth.py::test_duplicate_email_registration_fails PASSED       [ 12%]
tests/test_auth.py::test_registration_validation_error PASSED            [ 15%]
tests/test_auth.py::test_login_success PASSED                            [ 17%]
tests/test_auth.py::test_login_invalid_password PASSED                   [ 20%]
tests/test_auth.py::test_get_current_user_me PASSED                      [ 22%]
tests/test_auth.py::test_admin_role_authorization_enforced PASSED        [ 25%]
tests/test_health_and_security.py::test_health_check PASSED              [ 27%]
tests/test_health_and_security.py::test_readiness_probe PASSED           [ 30%]
tests/test_health_and_security.py::test_integrations_status PASSED       [ 32%]
tests/test_health_and_security.py::test_cors_preflight PASSED            [ 35%]
tests/test_health_and_security.py::test_invalid_jwt_token PASSED         [ 37%]
tests/test_import.py::test_admin_import_valid_stations_csv PASSED        [ 40%]
tests/test_import.py::test_admin_import_invalid_csv_rejected PASSED      [ 42%]
tests/test_import.py::test_passenger_forbidden_from_import PASSED        [ 45%]
tests/test_import.py::test_list_import_jobs PASSED                       [ 47%]
tests/test_ml_pipeline_and_endpoints.py::test_processed_parquet_schemas_and_integrity PASSED [ 50%]
tests/test_ml_pipeline_and_endpoints.py::test_no_missing_actual_delays_replaced_with_zero PASSED [ 52%]
tests/test_ml_pipeline_and_endpoints.py::test_data_leakage_absence PASSED [ 55%]
tests/test_ml_pipeline_and_endpoints.py::test_model_artifacts_serialization_and_reload PASSED [ 57%]
tests/test_ml_pipeline_and_endpoints.py::test_ml_health_endpoint PASSED  [ 60%]
tests/test_ml_pipeline_and_endpoints.py::test_ml_models_endpoint PASSED  [ 62%]
tests/test_ml_pipeline_and_endpoints.py::test_ml_predict_delay_endpoint PASSED [ 65%]
tests/test_ml_pipeline_and_endpoints.py::test_ml_predict_status_endpoint PASSED [ 67%]
tests/test_ml_pipeline_and_endpoints.py::test_ml_predict_both_endpoint PASSED [ 70%]
tests/test_ml_pipeline_and_endpoints.py::test_ml_invalid_payload_validation PASSED [ 72%]
tests/test_predictions.py::test_predict_arrival_delay PASSED             [ 75%]
tests/test_predictions.py::test_predict_departure_delay PASSED           [ 77%]
tests/test_predictions.py::test_predict_both_delays PASSED               [ 80%]
tests/test_predictions.py::test_prediction_history_and_ownership PASSED  [ 82%]
tests/test_trains_and_stations.py::test_list_stations PASSED             [ 85%]
tests/test_trains_and_stations.py::test_create_station_admin_only PASSED [ 87%]
tests/test_trains_and_stations.py::test_list_trains_and_filtering PASSED [ 90%]
tests/test_trains_and_stations.py::test_get_train_details_by_number PASSED [ 92%]
tests/test_trains_and_stations.py::test_get_train_schedule PASSED        [ 95%]
tests/test_trains_and_stations.py::test_create_and_update_train_admin PASSED [ 97%]
tests/test_trains_and_stations.py::test_search_train_routes PASSED       [100%]

======================= 40 passed in 6.80s ========================
```

### 6.2 Frontend Production Build (Vite)
```text
vite v6.4.6 building for production...
✓ 2072 modules transformed.
dist/index.html                   1.24 kB │ gzip:   0.64 kB
dist/assets/index-1CRlb2Zy.css   33.31 kB │ gzip:   6.32 kB
dist/assets/icons-fz13y_-z.js    16.17 kB │ gzip:   3.70 kB
dist/assets/vendor-C6ZThO3h.js  165.60 kB │ gzip:  54.18 kB
dist/assets/index-f81tWzJQ.js   212.13 kB │ gzip:  53.73 kB
dist/assets/charts-CJsSHIwl.js  445.80 kB │ gzip: 118.23 kB
✓ built in 2.52s
```

### 6.3 End-to-End Inference Verification
Live execution of the prediction workflow yielded:
- **Input**: Train `12637` (Pandian SF), Station `TBM` (Tambaram), Prior Delay `14.0 min`, Rain `1.5 mm`.
- **Response**: Status `200 OK`.
  - Predicted Delay: `13.6 minutes` (XGBoost Regressor).
  - Status Label: `Delayed (> 15 min)` (XGBoost Classifier).
  - Delay Probability: `58.4%`.
  - Confidence Score: `93.3%`.
  - Feature Contributions:
    - Preceding Station Delay: `+9.1m`
    - Section Interlocking Aspect: `+0.8m`
    - Atmospheric Precipitation: `+0.5m`
    - Loco Speed Catch-up Margin: `-2.8m`
  - Recommended Dispatch Action: *"Maintain regular timetable dispatch. Monitor interlocking clearance."*

---

## 7. Local Setup and Execution Instructions

### 7.1 Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- PostgreSQL 17 (running on port 5432)

### 7.2 Database Setup
```bash
# Start PostgreSQL (if not already running)
brew services start postgresql@17

# Create database and run migrations
cd backend
alembic upgrade head

# Seed initial Southern Railway corridor data (trains, stations, schedules)
.venv/bin/python scripts/seed_db.py
```

### 7.3 Start the FastAPI Backend
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 7.4 Start the React Frontend
```bash
# In the project root
npm install
npm run dev
```
Access the application at `http://localhost:5173`.

### 7.5 Running with Docker Compose
Alternatively, launch both backend and database using Docker Compose:
```bash
cd backend
docker-compose up -d --build
```
