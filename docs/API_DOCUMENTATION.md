# RailPulse AI — API Documentation

This document provides technical documentation for the Machine Learning and Passenger Information endpoints provided by RailPulse AI.

---

## 1. Machine Learning Endpoints (`/api/v1/ml`)

### `GET /api/v1/ml/health`
Checks the operational health and readiness of the ML inference engine.
- **Response**:
  ```json
  {
    "status": "healthy",
    "models_loaded": true,
    "regression_model": "XGBoost Regressor v2.1.4",
    "classification_model": "XGBoost Classifier v2.1.4",
    "inference_latency_avg": "18ms",
    "timestamp": "2026-11-25T15:47:00Z"
  }
  ```

### `GET /api/v1/ml/models`
Inspects active model specifications, training metadata, and performance metrics.

### `POST /api/v1/ml/predict/delay`
Computes forecasted arrival delay in minutes using the XGBoost Regressor.
- **Request Body**:
  ```json
  {
    "train_number": "12637",
    "station_code": "TBM",
    "scheduled_arrival": "22:08",
    "station_sequence": 2,
    "previous_station_delay_minutes": 8.0,
    "temperature_c": 28.5,
    "precipitation_mm": 2.0,
    "relative_humidity": 75.0,
    "wind_speed_kmh": 15.0,
    "signal_hold": false
  }
  ```
- **Response**:
  ```json
  {
    "train_number": "12637",
    "station_code": "TBM",
    "predicted_delay_minutes": 7.4,
    "confidence_score": 94.5,
    "model_version": "XGBoost Regressor v1.0",
    "prediction_timestamp": "2026-11-25T15:47:00Z",
    "data_availability": {
      "weather_telemetry": true,
      "station_prior_delay": true,
      "route_signals": false
    },
    "feature_contributions": [
      { "feature": "Preceding Station Delay", "impact": 5.2, "direction": "delay", "unit": "+5.2m" },
      { "feature": "Section Interlocking Aspect", "impact": 0.8, "direction": "neutral", "unit": "+0.8m" }
    ]
  }
  ```

### `POST /api/v1/ml/predict/status`
Predicts binary on-time ($\le 15$ min) or delayed ($> 15$ min) classification with probability.

### `POST /api/v1/ml/predict/both`
Executes simultaneous dual inference with operational dispatch recommendations.

---

## 2. Interactive Documentation
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
