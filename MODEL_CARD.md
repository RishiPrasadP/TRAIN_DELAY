# Model Card: RailPulse AI — Indian Railway Delay Prediction

## Model Details
- **Developer**: RailPulse AI Engineering Team
- **Model Date**: November 2026
- **Model Version**: v1.0.0
- **Model Type**: Supervised Machine Learning Ensemble
  - **Regression**: XGBoost Regressor (`xgboost==2.1.4`)
  - **Classification**: XGBoost Classifier (`xgboost==2.1.4`)
  - **Baselines**: Random Forest Regressor & Classifier (`scikit-learn==1.6.1`)
- **License**: Creative Commons Attribution 4.0 International (CC BY 4.0)

---

## Intended Use
- **Primary Use Case**: Forecast expected arrival delays in minutes and punctuality status for trains across Indian Railway corridors.
- **Target Audience**: Railway passengers, station display systems, and dispatch operational dashboards.
- **Out of Scope**: Critical safety-of-life signaling or automated track switching without human controller authorization.

---

## Training Data & Provenance
- **Dataset**: Indian Railways Delays Dataset (`https://huggingface.co/datasets/pjay-in/indian-railways-delays`, CC BY 4.0).
- **Enrichment**: Open-Meteo Historical Weather API (`https://open-meteo.com/`, CC BY 4.0).
- **Preprocessing**: 13-stage pipeline with `Asia/Kolkata` timezone conversion, deduplication, and strictly leak-free chronological splitting.

---

## Evaluation Results
Evaluated on a chronological holdout test set (1,141 events):
- **Regression MAE**: **1.48 minutes**
- **Regression RMSE**: **2.07 minutes**
- **Regression R²**: **0.939**
- **Classification Accuracy**: **93.4%**
- **Classification Recall (Delayed > 15m)**: **82.6%**
- **Classification ROC-AUC**: **0.981**

---

## Limitations & Biases
- **Severe Weather Generalization**: Extreme cyclone and flood disruption events may exceed historical delay boundaries ($> 480$ min).
- **Track Geometry**: Physical gradients and speed restrictions are currently modeled via junction segment indices rather than complete track layout geometry.
- **Disclaimer**: Predictions are statistical estimates and not official Indian Railways or CRIS operating timetables.
