# Model Training Methodology & Reproducibility Guide

This document describes the training protocols, hyperparameter configurations, and reproducibility steps for **RailPulse AI**.

---

## 1. Environment & Reproducibility

Training is supported in two fully verified environments:
1. **Google Colab Notebook**: `notebooks/Railway_AI_Colab_Training_Pipeline.ipynb` (structured for Google Drive storage under `MyDrive/Railway_AI/`).
2. **Local Python CLI Pipeline**: `ml_training/train_all_models.py` executing inside `backend/.venv` (Python 3.11+ / 3.13).

---

## 2. Dataset Splitting Strategy

A strict **chronological split** is enforced to evaluate models under realistic operational conditions without future-data leakage:
- **Training Set (70%)**: Initial historical period.
- **Validation Set (15%)**: Intermediate chronological holdout for hyperparameter tuning.
- **Test Holdout Set (15%)**: Final chronological evaluation window (never seen during fitting).

---

## 3. Model Configurations & Hyperparameters

### Model 1: Random Forest Regressor
- Library: `scikit-learn==1.6.1`
- `n_estimators`: 100
- `max_depth`: 12
- `random_state`: 42
- `n_jobs`: -1

### Model 2: XGBoost Regressor (Selected Best)
- Library: `xgboost==2.1.4`
- `n_estimators`: 150
- `max_depth`: 6
- `learning_rate`: 0.08
- `random_state`: 42
- `n_jobs`: -1

### Model 3: Random Forest Classifier
- Library: `scikit-learn==1.6.1`
- `n_estimators`: 100
- `max_depth`: 12
- `random_state`: 42
- `n_jobs`: -1

### Model 4: XGBoost Classifier (Selected Best)
- Library: `xgboost==2.1.4`
- `n_estimators`: 150
- `max_depth`: 6
- `learning_rate`: 0.08
- `random_state`: 42
- `n_jobs`: -1

---

## 4. Execution Command
To execute local training and artifact generation:
```bash
cd /Users/rishi/Desktop/PY/Train_delay
PYTHONPATH=. backend/.venv/bin/python ml_training/train_all_models.py
```
Outputs are written to `backend/artifacts/models/` and `docs/charts/`.
