# RailPulse AI — AI-Based Railway Delay Prediction and Passenger Information System

**Corridor Focus**: Southern Railway (SR) Chennai Corridor (*MAS / MS – TBM – CGL – MDU*)  
**Architecture**: Python FastAPI Backend + PostgreSQL 17 + Scikit-Learn & XGBoost ML + React Frontend

---

## 1. Project Objective & Highlights

RailPulse AI provides an original, production-grade Machine Learning system for predicting Indian Railway train delays:
1. **Regression**: Predicts continuous expected arrival delay in minutes.
2. **Classification**: Predicts whether a train is on-time ($\le 15$ min) or delayed ($> 15$ min) with class probability.
3. **Weather Integration**: Ingests temperature, precipitation, humidity, and wind speed from Open-Meteo.
4. **Delay Propagation**: Models delay cascading across stations and corridor junctions.
5. **Passenger Information System**: Exposes RESTful endpoints consumed by the React dashboard and passenger alerts service.

---

## 2. Machine Learning Benchmark Results

Evaluated on chronological holdout test telemetry (1,141 events):

| Task | Selected Model | Primary Metric | Secondary Metric | Status |
|:---|:---|:---:|:---:|:---:|
| **Regression** | **XGBoost Regressor** (`best_regression_model.joblib`) | **MAE: 1.48 min** | **R²: 0.939** | Production Ready |
| **Regression Baseline**| Random Forest Regressor | MAE: 1.47 min | R²: 0.940 | Baseline |
| **Classification** | **XGBoost Classifier** (`best_classification_model.joblib`) | **Recall (Delayed): 82.6%** | **ROC-AUC: 0.981** | Production Ready |
| **Classification Baseline**| Random Forest Classifier | Accuracy: 93.0% | ROC-AUC: 0.969 | Baseline |

*Visual charts are available in `docs/charts/`: Confusion Matrix, Actual vs Predicted, Feature Importance, Model Comparison, and Error Distribution.*

---

## 3. Technology Stack & Directory Layout

- **Machine Learning**: Scikit-learn 1.6.1, XGBoost 2.1.4, Pandas 2.2.3, NumPy 2.1.3, PyArrow 19.0.0, Joblib 1.4.2
- **Backend API**: FastAPI 0.115, SQLAlchemy 2.0, PostgreSQL 17, Alembic 1.15, Pydantic v2
- **Frontend**: React + Vite + Tailwind CSS + Lucide React + Recharts + Axios
- **Testing**: Pytest (40 tests passed, 87% coverage)

```text
Train_delay/
├── backend/
│   ├── app/                      # FastAPI application (routers, services, repos, models, schemas)
│   ├── artifacts/models/         # Serialized pipelines (*.joblib), manifest, and schema
│   ├── data/
│   │   ├── raw/                  # Ingested Hugging Face raw dataset
│   │   └── processed/            # Cleaned, regression, and classification Parquet files
│   ├── migrations/               # Alembic database migrations
│   └── tests/                    # 40 automated unit & integration tests
├── docs/                         # Architecture, training, evaluation, and security documentation
│   ├── charts/                   # 5 generated evaluation plots (*.png)
│   ├── AI_ARCHITECTURE.md
│   ├── DATA_COLLECTION.md
│   ├── DATA_PREPROCESSING.md
│   ├── MODEL_TRAINING.md
│   ├── MODEL_EVALUATION.md
│   ├── OPEN_SOURCE_LICENSE_AUDIT.md
│   ├── DATA_PROVENANCE.md
│   ├── API_DOCUMENTATION.md
│   └── SECURITY_AUDIT.md
├── ml_training/                  # Data ingestion, preprocessing, training, and evaluation scripts
├── models/                       # Mirrored best model artifacts
├── notebooks/                    # Google Colab training notebook for Google Drive
├── src/                          # React + Tailwind CSS frontend
├── THIRD_PARTY_NOTICES.md        # Open-source attributions (CC BY 4.0)
├── MODEL_CARD.md                 # Standard model card
├── Dockerfile                    # Multi-stage production container
└── docker-compose.yml            # PostgreSQL 17 + FastAPI composition
```

---

## 4. Quick Start Guide

### Step 1: Run Automated Tests
```bash
cd backend
PYTHONPATH=. .venv/bin/pytest -v --cov=app
```
*(40 passed out of 40 tests, 100% pass rate)*

### Step 2: Start Backend Server
```bash
cd backend
PYTHONPATH=. .venv/bin/uvicorn app.main:app --reload --port 8000
```
- Interactive Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ML Health Probe: [http://localhost:8000/api/v1/ml/health](http://localhost:8000/api/v1/ml/health)

### Step 3: Start React Frontend
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Step 4: Docker Compose Deployment
```bash
docker-compose up -d --build
```
