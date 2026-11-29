# RailPulse AI — Production Backend Architecture & API Guide

AI-Based Railway Delay Prediction and Passenger Information System for the Southern Railway (SR) Chennai Corridor (*MAS / MS – TBM – CGL – MDU*).

---

## 1. System Overview

RailPulse AI provides high-precision train delay forecasting, real-time section bottleneck detection, automated passenger delay subscriptions, and administrative fleet management.

- **Framework**: FastAPI (Asynchronous Python 3.11+)
- **Database**: PostgreSQL 17 with SQLAlchemy 2.0 ORM & Alembic migrations
- **Driver**: psycopg 3 (native C connection pooling)
- **Validation**: Pydantic v2
- **Security**: JWT Access Tokens (HS256) + Bcrypt password hashing
- **Machine Learning**: Scikit-learn (Random Forest) + XGBoost Regressors (separate training vs inference pipeline)
- **Quality Assurance**: Pytest + HTTPX TestClient with automated transactional isolation

---

## 2. Directory Structure

```text
backend/
├── app/
│   ├── api/
│   │   ├── compat/               # Legacy React frontend endpoints (/api/dashboard/stats, /api/predict)
│   │   ├── deps.py               # Dependency injection (Auth, Roles, DB Session)
│   │   └── v1/
│   │       ├── api.py            # Central v1 router registry
│   │       └── endpoints/        # auth, trains, stations, schedules, routes, predictions, alerts, admin, health
│   ├── core/
│   │   ├── config.py             # Pydantic BaseSettings with typed environment configs
│   │   ├── database.py           # SQLAlchemy 2 declarative engine & connection pooling
│   │   └── security.py           # Password hashing & JWT generation/verification
│   ├── integrations/             # Provider-independent adapters (Weather, Railway Status, Alerts)
│   ├── middleware/               # Structured access & latency logging middleware
│   ├── ml/
│   │   └── predictor.py          # Dual XGBoost inference engine with SHAP feature impact
│   ├── models/                   # 12 SQLAlchemy ORM entities
│   ├── repositories/             # Database repository pattern (CRUD & queries)
│   ├── schemas/                  # Pydantic v2 request/response contracts
│   └── services/                 # Core business logic (auth, train, prediction, alert, import)
├── artifacts/
│   └── models/                   # Serialized XGBoost pipelines (*.joblib) & metadata JSON
├── data/                         # CSV datasets (synthetic training telemetry)
├── migrations/                   # Alembic database migrations
├── ml_training/                  # Isolated offline training scripts & evaluation
├── scripts/                      # DB seeding & operational utilities
├── tests/                        # Comprehensive Pytest suite (30 unit & integration tests)
├── Dockerfile                    # Multi-stage production container definition
└── requirements.txt              # Pinned Python package dependencies
```

---

## 3. Database & Alembic Migrations

### Running Migrations
To apply database migrations to your PostgreSQL instance:
```bash
cd backend
alembic upgrade head
```

### Seeding Southern Railway Demo Corridor Dataset
Populate 17 corridor stations (*MAS, MS, MBM, GDY, TBM, CGL, TMV, MLMR, CKM, VM, TMV, ALU, TPJ, MPA, DG, KQN, MDU*), trains (*12637 Pandian SF, 20607 Vande Bharat, etc.*), timetable schedules, and demo users:
```bash
PYTHONPATH=. .venv/bin/python scripts/seed_db.py
```

Default Seed Accounts:
- **System Administrator**: `admin@railpulse.ai` / `AdminPass123!`
- **Passenger**: `passenger@railpulse.ai` / `PassengerPass123!`

---

## 4. Machine Learning Pipeline

Model training is strictly decoupled from online API inference:

1. **Synthetic Telemetry Generation**:
   ```bash
   python ml_training/generate_synthetic_training_data.py
   ```
   Generates 12,000 chronological corridor records with signal holds, headway conflicts, dwell, and weather features into `backend/data/train_delay_synthetic_ml.csv`.

2. **Model Training**:
   ```bash
   python ml_training/train_arrival.py
   python ml_training/train_departure.py
   ```
   Trains Baseline, Random Forest, and XGBoost with chronological train/validation/test holdout splits.

3. **Performance Metrics**:
   - **Arrival Delay Model**: XGBoost Regressor | MAE: **1.72 min** | R²: **0.835**
   - **Departure Delay Model**: XGBoost Regressor | MAE: **1.93 min** | R²: **0.843**

Artifacts are persisted to `backend/artifacts/models/arrival_delay_model_v1.joblib` and `backend/artifacts/models/departure_delay_model_v1.joblib`.

---

## 5. API Reference & Swagger UI

Start the local development server:
```bash
cd backend
PYTHONPATH=. .venv/bin/uvicorn app.main:app --reload --port 8000
```
Interactive API documentation is accessible at:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **OpenAPI JSON**: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)

---

## 6. Running the Automated Test Suite

The test suite validates authentication, role authorization, train and station CRUD, machine learning predictions, alert subscriptions, and CSV data ingestion against an isolated test database (`railway_prediction_test`).

Run Pytest with coverage reporting:
```bash
cd backend
PYTHONPATH=. .venv/bin/pytest --cov=app --cov-report=term-missing
```

**Test Results Summary**:
- **Tests Executed**: 30 passed, 0 failed
- **Overall Code Coverage**: 87%

---

## 7. Docker & Container Deployment

To launch the entire platform (PostgreSQL 17 + FastAPI Backend) via Docker Compose:

```bash
docker-compose up -d --build
```

Check service status:
```bash
docker-compose ps
docker-compose logs -f backend
```

Stop services:
```bash
docker-compose down
```
