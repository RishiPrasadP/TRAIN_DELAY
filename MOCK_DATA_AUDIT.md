# RailPulse AI — Phase 2: Frontend Mock Data & Static Fallback Audit

> **Audit Scope:** Read-only inspection of `src/` (`pages/`, `components/`, `services/`, `utils/`, `App.jsx`) cross-referenced against FastAPI backend endpoints in `backend/app/`.  
> **Safety Compliance:** No source files, `src/utils/mockData.js`, backend routes, database schemas, or fallback logic were modified during this audit.

---

## 1. Executive Summary

Following earlier integration work, all primary service modules (`src/services/*.js`) are wired to FastAPI `/api/v1` endpoints, and **zero files in `src/` currently import `src/utils/mockData.js`**. However, auditing every component, page, and service line-by-line reveals **residual mock/hardcoded telemetry blocks**, **silent empty-array fallbacks (`try/catch -> []`)**, **hardcoded backend-stubbed sub-sections**, and **unwired UI controls** that still present demo metrics (`142 rakes`, `99.4%`, `42ms`, `12.4M+`, hardcoded block schematics, and static gateway/audit cards) instead of live database or ML model values.

### Summary by Classification
| Code | Meaning | Count of Findings |
|---|---|---|
| **A** | Real API data – already integrated | 14 modules/sections |
| **B** | Static UI content – legitimate content, should remain | Marketing prose, navigation chrome, form labels |
| **C** | Mock / hardcoded telemetry data – must eventually be replaced | 14 UI/service items (+ `mockData.js` cleanup) |
| **D** | API fallback – hides actual backend failures | 4 fallback paths |
| **E** | Unverified / incomplete wiring – needs further investigation | 3 controls/endpoints |

---

## 2. Complete Mock-Data & Classification Inventory

| Component / Module | Current Data Source | Backend Endpoint | Status | Recommended Action |
|---|---|---|---|---|
| `src/utils/mockData.js` | Static `CORRIDOR_STATIONS`, `MOCK_TRAINS`, `MOCK_STATS`, `MOCK_HOURLY_TRENDS`, `MOCK_PUNCTUALITY_BREAKDOWN`, `MOCK_ALERTS`, `MOCK_ANALYTICS`, `MOCK_DATASETS` | Replaced by `/dashboard/stats`, `/trains`, `/alerts`, `/analytics`, `/datasets` | **C** | Retain until Phase 3 cleanup completes, then remove once unused and verified |
| `src/services/api.js` | Axios `apiClient` (`VITE_API_BASE_URL \|\| http://localhost:8000/api/v1`) + JWT interceptor | All `/api/v1/*` routes | **A** | Keep; consider surfacing 401 redirect notification to `/login` when protected requests fail |
| `src/services/predictionService.js` (`predictDelay`) | `POST /api/v1/ml/predict/both` (no error swallowing; heuristic 3-bucket split + weather literal map) | `POST /api/v1/ml/predict/both` | **A / E** | Preserve fail-loud behavior; replace heuristic 3-bucket probability split with genuine binary `delay_probability` / regression output |
| `src/services/predictionService.js` (`getPredictionHistory`) | `try/catch` returning `[]` on failure | `GET /api/v1/predictions/history` | **D** | Remove silent `catch -> []`; throw error so `HistoryPage.jsx` displays real API/auth errors |
| `src/services/notificationService.js` (`getNotifications`) | `try/catch` returning `[]` on failure | `GET /api/v1/alerts/notifications` | **D** | Remove silent `catch -> []` so `AlertsPage.jsx` can distinguish empty inbox from backend errors |
| `src/services/trainService.js` (`getLiveTrains`) | Calls `GET /api/v1/trains`, then hardcodes `delayMinutes: 0.0`, `delayVariance: '0 min'`, `status: 'On-Time'`, `platform: '1'`, `predArr: 'Run AI Check'` | `GET /api/v1/trains` | **A / C** | Enrich `TrainOut` (or join latest `Prediction`) on backend so status/delay/arrival are real DB values rather than `'On-Time'` defaults |
| `src/components/dashboard/CorridorBar.jsx` | Renders `stations` prop passed from `Dashboard.jsx` | `GET /api/v1/dashboard/stats` | **A** | Keep; note backend `stations[].occupancy` and `latency` in `dashboard.py` use static rules |
| `src/pages/LandingPage.jsx` (Predictor & Corridor Radar) | Fetches `getLiveTrains()`, `getDashboardStats()`, submits `predictDelay()` | `GET /trains`, `GET /dashboard/stats`, `POST /ml/predict/both` | **A / D** | Remove fallback `<option value="12637">... (Backend Offline/Loading)</option>` when fleet fails to load; show explicit offline notice |
| `src/pages/LandingPage.jsx` (Ticker, Hero Copy & Scale Stats) | Hardcoded `142`, `81.7%`, `42ms`, `99.4%`, `12.4M+`, `XGBoost v3` | `GET /dashboard/stats`, `GET /ml/health`, `GET /ml/models` | **C** | Bind ticker and Trust & Scale cards to live `dashRes.stats`, `getMLHealth()`, and `getMLModels()` (or display `—` when offline) |
| `src/pages/Dashboard.jsx` | Live `getDashboardStats()` + loading/error states; hardcoded copy `"for 142 rakes"` (L253) & `"View Full Fleet (142 Rakes)"` (L322) | `GET /api/v1/dashboard/stats` | **A / C** | Replace `142` strings with `stats.activeRakes`; replace backend static `hourlyTrends` with DB-aggregated trends |
| `src/pages/TrainMonitoring.jsx` | Live `getLiveTrains()` + dynamic `counts` + error/empty states; static `Real-Time Block Interlocking Schematic` (L225–296: `20607 VB 128 km/h`, `12637 SF +18m`, `16127 Held +42m`) | `GET /api/v1/trains` | **A / C** | Drive schematic dynamically from loaded trains/stations (or label explicitly as Corridor Topology Reference) |
| `src/pages/TrainDetails.jsx` | Live `getTrainDetails(id)`; hardcoded chart `speed` formula (L71), static subtext `"-2.4% vs 30-day baseline"` (L185), `"+4m"` (L203), `"14 min recovery..."` (L395) | `GET /api/v1/trains/{train_number}` | **A / C** | Compute chart speed & dispatch advisory dynamically from `train` fields; replace backend hardcoded delays for `12637`/`16127` in `train_service.py` |
| `src/pages/PredictionPage.jsx` | Live `getLiveTrains()`, `getStations()`, `predictDelay()`; hardcoded header tags (`Pipeline v3.28`, `RF 0.46 : XGB 0.54`, `AUC-ROC: 0.962`) & static bottom `Subdivision Section Interlocking` cards (L480–517) + fallback station `<option>` list (L214–217) | `GET /trains`, `GET /stations`, `GET /ml/models`, `POST /ml/predict/both` | **A / C / D** | Fetch `getMLModels()` + `getMLHealth()` for header tags; remove hardcoded station `<option>` fallback; replace/label static interlocking status cards |
| `src/pages/AlertsPage.jsx` | Live `getAlerts()`, `getUserSubscriptions()`, `getNotifications()`; hardcoded `incidentStatsData` chart (L140–146), `Passenger Alert Gateway` card (L514–536), `Protocol Audit Trail` card (L539–558); unused `loading` state; filter mismatch | `GET /api/v1/alerts`, `/alerts/subscriptions`, `/alerts/notifications`, `/alerts/{id}/acknowledge`, `/alerts/broadcast` | **A / C / E** | Render `loading` & empty states; compute `incidentStatsData` from live alerts; wire/remove static Gateway & Audit Trail cards; persist ack/broadcast on backend |
| `src/pages/AnalyticsPage.jsx` | Live `getAnalyticsData()`; `timeframe` toggle (`24h`/`7d`/`30d`) doesn't query backend; `Export CSV` uses `alert(...)` (L119) | `GET /api/v1/analytics` | **A / E** | Support `?timeframe=` query param on `/analytics` and implement real CSV blob export |
| `src/pages/DataManagement.jsx` | Live `getDatasets()`, `getMLModels()`, `getMLHealth()`; row `Sync` & `Export` buttons trigger `alert(...)` (L250, L256) | `GET /api/v1/datasets`, `GET /api/v1/ml/models`, `GET /api/v1/ml/health` | **A / C** | Wire row actions or remove `alert(...)` placeholders; note `/ml/models` returns real `model_manifest.json` metrics |
| `src/pages/HistoryPage.jsx` | Live `getPredictionHistory(0, 50)` for authenticated user | `GET /api/v1/predictions/history` | **A** | Add pagination controls (`skip`/`limit`) |
| `src/pages/LoginPage.jsx` | Live `login()` and `register()` | `POST /api/v1/auth/login`, `POST /api/v1/auth/register` | **A** | Fully integrated |
| `src/components/layout/Sidebar.jsx` | Hardcoded `42ms` banner (L78), `badge: '4'` on Alerts (L26), `/trains/12637` link (L25) | `GET /api/v1/ml/health`, `GET /api/v1/alerts` | **C** | Pass live ML latency & active alert count from `AppLayout` / shared hook |
| `src/components/layout/Header.jsx` | Live `getMLHealth()` and `localStorage` user info; `unreadAlertsCount` defaults to `0` (not passed by `AppLayout.jsx`) | `GET /api/v1/ml/health`, `GET /api/v1/alerts` | **A / E** | Pass live `unreadAlertsCount` from `AppLayout.jsx` or fetch count |
| `src/components/common/StatCard.jsx`, `StatusBadge.jsx`, `AppLayout.jsx` | Pure presentational components / layout shell | N/A | **B** | Keep unchanged |

---

## 3. File-by-File Findings

### 3.1 Priority File: `src/utils/mockData.js`
- **Contents (531 lines):** Exports `CORRIDOR_STATIONS`, `MOCK_TRAINS` (7 trains), `MOCK_STATS` (`activeRakes: 142`, `dualModelAcc: 99.4`), `MOCK_HOURLY_TRENDS`, `MOCK_PUNCTUALITY_BREAKDOWN`, `MOCK_ALERTS` (5 alerts), `MOCK_ANALYTICS`, and `MOCK_DATASETS`.
- **Import Check:** `grep -rn "mockData\|MOCK_"` across `src/` shows **0 active imports** in any page, component, or service.
- **Risk:** While unimported, its presence risks accidental re-import and confuses project audits with synthetic `142 rakes` / `99.4%` numbers.

### 3.2 Priority File: `src/pages/LandingPage.jsx`
- **Wired (Class A):** `useEffect` (lines 42–57) calls `getLiveTrains()` and `getDashboardStats()` to populate the Quick Predictor `<select>` (`fleetTrains`) and the Corridor Radar section (`corridorStations`). `handleQuickPredict` calls `predictDelay()`.
- **Remaining Hardcoded / Fallback Items:**
  - **Lines 93–103:** Top telemetry ticker hardcodes `Active Rakes: 142`, `Punctuality Index: 81.7%`, `Inference Latency: 42ms`, `Dual-Model Acc: 99.4%`.
  - **Line 162 & 418:** Hero & capability copy claims `XGBoost v3`, `5+ years of Southern Railway schedule telemetry`, and `99.4% ROC-AUC precision` (actual evaluated `model_manifest.json` classification ROC-AUC is `0.981` / `98.1%`).
  - **Line 231 (Class D):** `<option value="12637">12637 — Pandian Superfast Express (Backend Offline/Loading)</option>` remains selectable when `fleetTrains.length === 0`.
  - **Lines 522, 556–570:** Hardcodes `42ms Inference Latency`, `12.4M+`, `99.4%`, `142`.

### 3.3 Priority File: `src/components/dashboard/CorridorBar.jsx`
- **Status:** **Class A (Integrated).** Accepts `{ stations = [] }` prop from `Dashboard.jsx`, renders loading/empty state cleanly (`"No station telemetry available from backend database."`), and does not import `mockData.js`.
- **Backend Dependency Note:** `GET /api/v1/dashboard/stats` (`backend/app/api/v1/endpoints/dashboard.py` lines 124–125) calculates `activeRuns` from PostgreSQL, but statically assigns `occupancy: "High" if s.code in ("TBM", "MS", "MAS") else "Normal"` and `latency: "18ms"`.

### 3.4 Priority File: `src/pages/AlertsPage.jsx` & `src/services/alertService.js`
- **Status:** `MOCK_ALERTS` is no longer used. `AlertsPage.jsx` fetches `getAlerts()`, `getUserSubscriptions()`, and `getNotifications()` on mount.
- **Remaining Static/Mock Elements & Gaps:**
  - **Lines 140–146 (`incidentStatsData`):** Hardcoded bar chart counts (`Signals: 14`, `Headway: 18`, `Congestion: 12`, `Weather: 7`, `Mechanical: 4`).
  - **Lines 514–536 (`Passenger Alert Gateway`):** Hardcoded `"Online (99.8%)"`, `"Synchronized"`, `"Active (42ms)"` without calling `/api/v1/integrations/status`.
  - **Lines 539–558 (`Protocol Audit Trail`):** Hardcoded 3 historical log strings (`14:31:10 IST ... 16127`).
  - **Lines 131–138 (Filter Mismatch):** Filter buttons check `a.category.includes('Interlocking' | 'Headway' | 'Passenger' | 'Weather')`, whereas backend `GET /api/v1/alerts` emits `category: "ML Delay Forecast"` or `HistoricalDelay.delay_reason`.
  - **Missing Loading & Empty UI:** `loading` state (line 43) is updated in `loadAlertsData()`, but no loading spinner or empty-state message is rendered when `filteredAlerts.length === 0`.

### 3.5 Priority File: `src/services/predictionService.js`
- See **Section 5 (Special Prediction-Service Audit)** below for the full line-by-line analysis.

### 3.6 Other Pages & Layout Components
- **`src/pages/Dashboard.jsx`:** Lines 253 & 322 display hardcoded `"142 rakes"` / `"View Full Fleet (142 Rakes)"` instead of `{stats.activeRakes}`.
- **`src/pages/TrainMonitoring.jsx`:** Lines 225–296 render a hardcoded `Real-Time Block Interlocking Schematic` (`20607 VB 128 km/h`, `12637 SF +18m`, `16127 Held +42m`).
- **`src/pages/TrainDetails.jsx`:** Line 71 synthesizes chart speeds (`idx === 2 ? 32 : ... 95 - idx * 2`), line 185 hardcodes `"-2.4% vs 30-day baseline"`, line 203 hardcodes `"Predicted arrival variance +4m"`, and line 395 hardcodes `"14 min recovery predicted post-Chengalpattu"`.
- **`src/pages/PredictionPage.jsx`:** Lines 111–128 hardcode `"Pipeline v3.28"`, `"RF 0.46 : XGB 0.54"`, `"AUC-ROC: 0.962"`; lines 214–217 keep hardcoded `<option>` fallbacks (`TBM`, `CGL`, `MS`, `MAS`); lines 480–517 display static subdivision interlocking status cards.
- **`src/pages/AnalyticsPage.jsx`:** `timeframe` selector (`24h`/`7d`/`30d`) does not re-fetch or filter data; `Export CSV` invokes `alert(...)`.
- **`src/pages/DataManagement.jsx`:** Table row `Sync` and `Export` buttons invoke `alert(...)`.
- **`src/components/layout/Sidebar.jsx`:** Hardcodes `42ms` (L78), `badge: '4'` (L26), and `/trains/12637` (L25).

---

## 4. Backend Endpoint Compatibility Matrix

| Intended Endpoint | Method | Request Params / Body | Response Shape Verified | Auth Required | Error / Loading Handling | Required Mapping / Gaps |
|---|---|---|---|---|---|---|
| `/api/v1/dashboard/stats` | `GET` | None | `{ stats, stations, hourlyTrends, punctualityBreakdown, recentTrains }` | Optional (Public) | Loading + retry UI in `Dashboard.jsx` | Backend `hourlyTrends` (L156–163) & `networkSpeedAvg` are still static in `dashboard.py` |
| `/api/v1/analytics` | `GET` | None (no `timeframe` param) | `{ corridorPerformance, modelAccuracy, delayCauses, ensembleAucPct, regressionR2, regressionMae, stationBottlenecks }` | Optional (Public) | Loading + error UI in `AnalyticsPage.jsx` | Add optional `timeframe` param; `modelAccuracy` only has 1 point (`"Holdout Baseline"`) |
| `/api/v1/datasets` | `GET` | None | `[{ id, name, source, license, format, period, features, size, records, lastSynced, status }]` | Optional (Public) | Loading + error UI in `DataManagement.jsx` | Matches `DataManagement.jsx` columns |
| `/api/v1/trains` | `GET` | `skip, limit, search, station, status, type` | `List[TrainOut]` (`id, train_number, name, train_type, priority, origin_station, destination_station, distance_km, max_mps, coaches_info, loco_info, route_name, is_active`) | Optional (Public) | Loading + error/empty rows in `TrainMonitoring.jsx` | `TrainOut` lacks live delay/status; `trainService.js::getLiveTrains()` defaults `delayMinutes: 0.0`, `status: 'On-Time'` |
| `/api/v1/trains/{train_number}` | `GET` | Path `train_number` | `TrainDetailOut` (`stops`, `current_location`, `delay_minutes`, `bottlenecks`, `shap_factors`) | Optional (Public) | Loading + error UI in `TrainDetails.jsx` | Backend `TrainService.get_train_detail()` hardcodes delays/bottlenecks/SHAP for `12637`/`16127` |
| `/api/v1/stations` | `GET` | `skip, limit, search, division, zone` | `List[StationOut]` | Optional (Public) | Consumed by `PredictionPage.jsx` | Compatible |
| `/api/v1/ml/health` | `GET` | None | `{ status, models_loaded, regression_model, classification_model, inference_latency_avg, timestamp }` | Public | Handled in `Header.jsx` & `DataManagement.jsx` | `inference_latency_avg` is static `"18ms"` in `ml/prediction_service.py` |
| `/api/v1/ml/models` | `GET` | None | `MLModelsOut` (`project, export_timestamp, regression, classification, disclaimer`) | Public | Consumed by `DataManagement.jsx` | Should also be consumed by `LandingPage.jsx` & `PredictionPage.jsx` |
| `/api/v1/ml/predict/both` | `POST` | `MLPredictRequest` (`train_number, station_code, scheduled_arrival, station_sequence, previous_station_delay_minutes, temperature_c, precipitation_mm, relative_humidity, wind_speed_kmh, signal_hold`) | `MLPredictBothOut` (`predicted_delay_minutes, is_delayed, status_label, delay_probability, confidence_score, model_version, prediction_timestamp, feature_contributions, recommended_dispatch_action, data_availability`) | Optional JWT (persists `user_id` if present) | Propagates error to `PredictionPage.jsx` & `LandingPage.jsx` | Compatible; weather inputs on UI are mapped from 3 presets rather than direct weather API |
| `/api/v1/predictions/history` | `GET` | `skip, limit` | `List[PredictionHistoryItem]` | **Required JWT** | `HistoryPage.jsx` checks `isAuthenticated()` | `predictionService.js::getPredictionHistory` swallows errors into `[]` |
| `/api/v1/alerts` | `GET` | None (no filter/pagination params) | `List[{ id, trainNumber, trainName, category, severity, time, title, location, details, mlImpact, recommendedAction, status, passengersAlerted }]` | Public | Error banner in `AlertsPage.jsx`; missing loading/empty state | No pagination or server-side filtering; `category` differs from UI filter pills |
| `/api/v1/alerts/{id}/acknowledge` | `POST` | Path `id` | `{ success, alert_id, status }` | Public | Updates local React state only | Non-persistent stub in `alerts.py` |
| `/api/v1/alerts/broadcast` | `POST` | JSON `{ message, target }` | `{ success, broadcast_id, message, channels, delivered_count, timestamp }` | Public | Modal success banner | Non-persistent stub (`delivered_count: 4820` hardcoded in `alerts.py`) |
| `/api/v1/alerts/subscriptions` | `GET/POST/DELETE` | `AlertSubscriptionCreate` / path `id` | `List[AlertSubscriptionOut]` / `AlertSubscriptionOut` / `204` | **Required JWT** | Form + inline error in `AlertsPage.jsx` | Fully DB-backed |
| `/api/v1/alerts/notifications` | `GET` | None | `List[NotificationLogOut]` | **Required JWT** | `AlertsPage.jsx` displays count | `notificationService.js` swallows errors into `[]` |
| `/api/v1/auth/*` | `POST/GET` | `UserLogin`, `UserCreate`, Bearer JWT | `Token`, `UserOut` | Public / JWT (`/me`) | `LoginPage.jsx` handles errors & loading | Fully DB-backed |

---

## 5. Special Prediction-Service Audit (`src/services/predictionService.js`)

1. **Calls Real ML Endpoint?** **Yes.** `predictDelay(payload)` (lines 13–54) sends `POST /api/v1/ml/predict/both` (`backend/app/api/v1/endpoints/ml.py::predict_both`), invoking the loaded XGBoost Regressor and Classifier pipelines via `MLPredictionService`.
2. **Handles Regression & Classification Responses?** **Partially with Heuristic Transform:**
   - Regression (`data.predicted_delay_minutes`) and classification (`data.status_label`, `data.delay_probability`, `data.confidence_score`) are read directly from `MLPredictBothOut`.
   - **Caveat (Lines 43–47):** `probabilityDistribution` converts binary `data.delay_probability` into 3 synthetic buckets (`onTime: (1 - p)*100`, `moderate: p*65`, `severe: p*35`) because `PredictionPage.jsx` displays a 3-card probability grid (`On-Time`, `Moderate`, `Severe`) while the XGBoost classifier is binary (`<= 15m` vs `> 15m`).
   - **Caveat (Lines 15–26):** Defaults `train_number: '12637'`, `station_code: 'TBM'`, `scheduled_arrival: '21:40'` and maps string weather (`'Heavy Rain'` → `14.5mm`, `'Light Rain'` → `3.5mm`, else `0.0mm`) rather than exposing numeric weather telemetry or fetching `/api/v1/integrations/status`.
3. **Do Errors Trigger a Hardcoded Prediction?**
   - In `predictDelay()`: **No** — errors are thrown and caught by `PredictionPage.jsx` / `LandingPage.jsx`, which display genuine API error banners (`predictionError` / `predictError`).
   - In `getPredictionHistory()` (lines 56–63): **Yes (Silent Fallback)** — catches all errors (including `401`/`500`/network offline) and silently returns `[]`, masking backend or auth failures in `HistoryPage.jsx`.
4. **Backend Compatibility & UI Error Display:**
   - Backend fields align cleanly with `PredictionPage.jsx`.
   - Recommendation: Remove `try/catch -> []` in `getPredictionHistory()`, label the binary delay probability accurately in `PredictionPage.jsx` instead of `65%/35%` moderate/severe splits, and align `LandingPage.jsx` error handling without silent mock train options.

---

## 6. Alerts Audit (`src/pages/AlertsPage.jsx` & `src/services/alertService.js`)

1. **Are Alerts Fetched from FastAPI?** **Yes.** `AlertsPage.jsx` calls `getAlerts()` (`GET /api/v1/alerts`), `getUserSubscriptions()` (`GET /api/v1/alerts/subscriptions`), and `getNotifications()` (`GET /api/v1/alerts/notifications`) inside `useEffect` on mount.
2. **Does `MOCK_ALERTS` Initialize or Replace Live State?** **No.** `MOCK_ALERTS` is no longer imported or used in `AlertsPage.jsx` or `alertService.js`.
3. **Loading, Empty, and Error States:**
   - **Error state:** Present (`error` banner renders when `getAlerts()` throws).
   - **Loading state:** `loading` state variable exists (`useState(true)`) and toggles `false` in `finally`, **but is never checked in JSX** (an empty list flashes briefly before fetch completes).
   - **Empty state:** **Missing** in the alert feed (`filteredAlerts.map(...)` renders nothing if `alerts` is empty or filtered to 0 items).
4. **Filtering and Pagination Support:**
   - **Backend `GET /api/v1/alerts` (`alerts.py` lines 55–113):** Hardcodes `.limit(10)` / `.limit(5)` with **no `skip`/`limit` pagination** and **no `severity`/`category` query parameters**.
   - **Frontend Filter Mismatch:** `SIGNALS`, `HEADWAY`, and `WEATHER` filter buttons match substrings `'Interlocking'`, `'Headway'`, `'Passenger'`, `'Weather'`, which do not match backend-generated `category: "ML Delay Forecast"`.
   - **Auxiliary Widgets Still Static:** `incidentStatsData` chart (L140–146), `Passenger Alert Gateway` status card (L514–536), and `Protocol Audit Trail` card (L539–558) still display hardcoded values, and `/acknowledge` + `/broadcast` endpoints do not persist state in PostgreSQL.

---

## 7. Dependencies, Migration Sequence & Potential Breaking Changes

### Affected Dependency Chains
1. `Prediction` / `TrainOut` / `Dashboard` chain: `backend/app/api/v1/endpoints/trains.py` & `dashboard.py` → `trainService.js` & `dashboardService.js` → `Dashboard.jsx`, `TrainMonitoring.jsx`, `TrainDetails.jsx`, `LandingPage.jsx`.
2. ML Metadata chain: `GET /api/v1/ml/models` & `GET /api/v1/ml/health` → `predictionService.js` → `Header.jsx`, `Sidebar.jsx`, `LandingPage.jsx`, `PredictionPage.jsx`, `DataManagement.jsx`.
3. Alerts & Notifications chain: `GET /api/v1/alerts`, `/alerts/notifications`, `/integrations/status` → `alertService.js` & `notificationService.js` → `AlertsPage.jsx`, `AppLayout.jsx`, `Sidebar.jsx`, `Header.jsx`.

### Recommended Migration Sequence (Phase 3)
1. **Step 1 — Remove Remaining Silent Fallbacks (`predictionService.js::getPredictionHistory`, `notificationService.js::getNotifications`, `LandingPage.jsx` fallback option, `PredictionPage.jsx` fallback `<option>`s):** Let errors surface cleanly with loading/error/empty UI states.
2. **Step 2 — Bind Landing, Sidebar & Prediction Headers to Live ML/Dashboard APIs:** Replace hardcoded `142`, `81.7%`, `42ms`, `99.4%`, `12.4M+`, `v3.28`, `badge: '4'` with values from `/dashboard/stats`, `/ml/health`, `/ml/models`, and `/alerts`.
3. **Step 3 — Enrich Backend `/trains`, `/dashboard/stats`, `/analytics`, and `/alerts`:**
   - Include latest delay/status on `/trains` (or dedicated fleet status schema) so `TrainMonitoring.jsx` and `TrainDetails.jsx` stop using static/synthetic delays.
   - Aggregate `hourlyTrends` and `incidentStatsData` from PostgreSQL `HistoricalDelay` / `Prediction` tables.
   - Add pagination (`skip`/`limit`) and category/severity filtering to `GET /api/v1/alerts`; persist alert acknowledgements & notification read states.
4. **Step 4 — Replace/Remove Static Sub-Panels & Placeholders:** Replace `TrainMonitoring.jsx` hardcoded schematic, `AlertsPage.jsx` `Protocol Audit Trail` & `Passenger Alert Gateway` (wire to `/integrations/status`), `PredictionPage.jsx` static interlocking cards, and `alert(...)` export/sync buttons.
5. **Step 5 — Archive/Delete `src/utils/mockData.js`:** Confirm zero references remain via grep + build before removal.

### Potential Breaking Changes to Watch
- Changing `GET /api/v1/trains` response schema (`TrainOut`) could break `backend/tests/test_trains_and_stations.py` unless new fields are additive/optional (`Optional[float] = 0.0`).
- Removing silent `[]` catches in `getPredictionHistory()` and `getNotifications()` requires callers (`HistoryPage.jsx`, `AlertsPage.jsx`) to gracefully catch `401` or network failures and display inline error alerts instead of crashing.
- Replacing the 3-bucket `probabilityDistribution` (`onTime`, `moderate`, `severe`) in `predictionService.js` requires updating `PredictionPage.jsx` cards (lines 329–355) to display binary XGBoost probabilities (`On-Time <= 15m` vs `Delayed > 15m`).

---

## 8. Required Post-Implementation Test Cases

1. **Backend Unavailable / 500 Handling:** Stop FastAPI and verify `Dashboard.jsx`, `TrainMonitoring.jsx`, `PredictionPage.jsx`, `AlertsPage.jsx`, `HistoryPage.jsx`, and `LandingPage.jsx` display clear error states with zero hardcoded predictions or fake `142`/`99.4%` metrics.
2. **Prediction Flow Accuracy:** Submit `POST /api/v1/ml/predict/both` on `/predict` and `/` and confirm predicted delay, binary probability, confidence, and SHAP-aligned contributions match backend JSON identically and persist to `HistoryPage.jsx`.
3. **Auth Failure Propagation:** Expire/remove JWT token and load `/history` and `/alerts`; verify `401` surfaces an authentication prompt rather than silently displaying empty arrays.
4. **Alerts Filtering, Loading & Empty States:** Test `GET /api/v1/alerts` with 0 records, 1+ records, and category/severity filters, confirming loading spinner, empty state, and filter pills work accurately.
5. **Regression Suite & Build:** Re-run `PYTHONPATH=. .venv/bin/pytest -v` (all backend API, DB, and ML tests) and `npm run build` (`vite build`).
