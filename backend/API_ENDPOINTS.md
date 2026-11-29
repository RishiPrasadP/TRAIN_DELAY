# RailPulse AI — API Endpoints Documentation

This document provides a comprehensive guide to all RESTful API endpoints in the RailPulse AI Backend.

Base URL: `http://localhost:8000`
API v1 Prefix: `/api/v1`
Interactive Swagger UI: `http://localhost:8000/docs`
ReDoc UI: `http://localhost:8000/redoc`
OpenAPI Specification: `http://localhost:8000/api/v1/openapi.json`

---

## 1. Authentication & Security

All authenticated endpoints require an `Authorization` HTTP header with a Bearer token:
```http
Authorization: Bearer <your_jwt_access_token>
```

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new passenger account. |
| `POST` | `/api/v1/auth/login` | Public | Authenticate with JSON `{email, password}` to get JWT token. |
| `POST` | `/api/v1/auth/token` | Public | OAuth2 standard form login (used by Swagger UI). |
| `GET` | `/api/v1/auth/me` | Authenticated | Retrieve current user profile. |

---

## 2. Health & Telemetry Status

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Uptime and service status probe. |
| `GET` | `/api/v1/ready` | Public | Readiness check verifying PostgreSQL connection & ML model readiness. |
| `GET` | `/api/v1/integrations/status` | Public | Status check for external Weather and Railway adapters. |

---

## 3. Trains & Fleet Telemetry

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/v1/trains` | Public | List all trains with filtering (`search`, `station`, `status`, `type`, `skip`, `limit`). |
| `GET` | `/api/v1/trains/{train_number}` | Public | Detailed train view with route stops, live block, and SHAP features. |
| `POST` | `/api/v1/trains` | Admin | Register a new train rake in the corridor. |
| `PUT` | `/api/v1/trains/{train_number}` | Admin | Update train configuration or route allocation. |

---

## 4. Stations & Network Corridor Nodes

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/v1/stations` | Public | List all stations with optional `division` and `zone` filters. |
| `POST` | `/api/v1/stations` | Admin | Register a new station junction. |

---

## 5. Schedules & Timetables

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/v1/schedules/train/{train_number}` | Public | Retrieve ordered station-by-station stop schedule for a train. |
| `POST` | `/api/v1/schedules` | Admin | Add a station stop to a train's timetable. |
| `PUT` | `/api/v1/schedules/{id}` | Admin | Update an existing station stop's arrival/departure timings. |
| `DELETE` | `/api/v1/schedules/{id}` | Admin | Remove a stop from a train timetable. |

---

## 6. Route Search

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/v1/routes/search` | Public | Search available trains between two stations (`?origin=MS&destination=MDU`). |

---

## 7. Machine Learning Delay Predictions

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `POST` | `/api/v1/predictions/arrival` | Public / Auth | Forecast train arrival delay variance in minutes. |
| `POST` | `/api/v1/predictions/departure` | Public / Auth | Forecast train departure delay variance. |
| `POST` | `/api/v1/predictions/both` | Public / Auth | Compute simultaneous dual arrival & departure predictions with SHAP factors. |
| `GET` | `/api/v1/predictions/history` | Authenticated | Retrieve passenger's past prediction requests. |
| `GET` | `/api/v1/predictions/{id}` | Authenticated | Fetch specific prediction by ID with ownership verification. |

### Sample Prediction Payload (`POST /api/v1/predictions/both`):
```json
{
  "train_number": "12637",
  "origin_station_code": "MS",
  "destination_station_code": "MDU",
  "current_station_code": "TBM",
  "weather": "Light Rain",
  "signal_hold": true,
  "prior_delay_minutes": 18.0,
  "time_slot": "Peak"
}
```

---

## 8. Alerts & Passenger Notifications

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `POST` | `/api/v1/alerts/subscriptions` | Authenticated | Subscribe to delay alerts for a train when delay exceeds threshold. |
| `GET` | `/api/v1/alerts/subscriptions` | Authenticated | List all active delay subscriptions for the user. |
| `DELETE` | `/api/v1/alerts/subscriptions/{id}` | Authenticated | Unsubscribe from an alert. |
| `GET` | `/api/v1/alerts/notifications` | Authenticated | Get in-app delay alerts and operational advisories. |
| `POST` | `/api/v1/alerts/evaluate` | Authenticated | Worker cycle trigger: evaluate subscriptions against live telemetry. |

---

## 9. Administrative & Data Management

| Method | Endpoint | Access | Summary |
|---|---|---|---|
| `GET` | `/api/v1/admin/users` | Admin | List all registered user accounts and their roles. |
| `GET` | `/api/v1/admin/predictions` | Admin | View global audit log of all system predictions. |
| `GET` | `/api/v1/admin/models` | Admin | Inspect active model algorithms, versions, and evaluation metrics. |
| `POST` | `/api/v1/admin/import/csv` | Admin | Upload and validate CSV dataset (`stations`, `trains`, `historical_delays`, `weather`). |
| `GET` | `/api/v1/admin/import/jobs` | Admin | Review past dataset import executions. |
| `GET` | `/api/v1/admin/import/jobs/{id}` | Admin | Examine row-level error log for a specific import job. |

---

## 10. Frontend Backward Compatibility Layer (`/api`)

To ensure seamless compatibility with existing React frontend clients, the following routes are provided:
- `GET /api/dashboard/stats`
- `GET /api/trains`
- `GET /api/trains/{train_id}`
- `POST /api/predict`
- `GET /api/alerts`
- `POST /api/alerts/{alert_id}/acknowledge`
- `POST /api/alerts/broadcast`
- `GET /api/analytics`
- `GET /api/datasets`

