# Data Provenance & Integrity Specification

This document details the provenance, lineage, transformations, and verification rules for all datasets ingested, processed, and utilized in the **RailPulse AI** system.

---

## 1. Primary Railway Delay Dataset

- **Source Identifier**: `huggingface.co/datasets/pjay-in/indian-railways-delays`
- **Curator / Publisher**: `pjay-in` on Hugging Face Datasets
- **License**: Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Declared Period**: 2025–2026 Historical Delays and NTES Telemetry
- **Format**: Parquet & CSV tabular archives
- **Attribution Statement**:
  > *"Indian Railways Delays Dataset by pjay-in, available under Creative Commons Attribution 4.0 International (CC BY 4.0) at https://huggingface.co/datasets/pjay-in/indian-railways-delays."*

### Historical vs. NTES Configuration Differentiation
The dataset contains two structural collection periods that must not be conflated:
1. **2025–2026 Historical Archive**: Batch-aggregated historical passenger and freight station delay observations. Reported arrival and departure delay minutes reflect post-journey logging.
2. **2026 NTES-Collected Live Stream**: High-frequency station passage recordings. Distinguishes between **Reported Arrival Times** (physical track-circuit / block clearance trigger) and **Estimated Arrival Times** (extrapolated ahead of time).

### Data Quality & Provenance Rules:
- **No Replacement of Missing Delay with Zero**: If `actual_arrival` or `arrival_delay_minutes` is missing or unrecorded, it is flagged as `NaN` or unobserved, never defaulted to `0.0`. A train with missing telemetry must not be treated as "on time".
- **Chronology Validation**: For every stop sequence, $T_{\text{scheduled\_arrival}} \le T_{\text{scheduled\_departure}}$. If actual timestamps exist, dwell time $\Delta T_{\text{dwell}} = T_{\text{actual\_departure}} - T_{\text{actual\_arrival}}$ must be non-negative ($\ge 0$).
- **Timezone Standardization**: All input timestamps (ISO strings, local railway timetables) are normalized to Indian Standard Time (`Asia/Kolkata`, UTC+05:30).

---

## 2. Weather Feature Enrichment Dataset

- **Source**: Open-Meteo Historical Weather API (`https://open-meteo.com/en/docs/historical-weather-api`)
- **License**: Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Attribution Statement**:
  > *"Weather data provided by Open-Meteo.com under CC BY 4.0 (https://open-meteo.com/)."*
- **Variables Collected**:
  - `temperature_2m` (°C): Ambient air temperature at station coordinates.
  - `relative_humidity_2m` (%): Relative atmospheric humidity.
  - `precipitation` (mm): Hourly rainfall accumulation.
  - `wind_speed_10m` (km/h): Surface wind velocity.
  - `weather_code` (WMO code): Clear, Fog, Rain, Thunderstorm indicators.
- **Merge Methodology**:
  - Spatial Join: Station coordinates (latitude, longitude) matched to nearest 0.1° grid.
  - Temporal Join: Observation hour rounded to the floor hour of `scheduled_arrival`.

---

## 3. Data Transformation & Output Lineage

The data pipeline processes raw data into immutable, versioned Parquet artifacts:

```text
Raw Ingestion (Hugging Face + Open-Meteo)
                 │
                 ▼
[ Data Hygiene & Timezone Normalization (Asia/Kolkata) ]
                 │
                 ▼
      railway_cleaned.parquet
                 │
       ┌─────────┴─────────┐
       ▼                   ▼
[ Feature Engineering ]  [ Feature Engineering ]
(Target: delay_minutes)   (Target: is_delayed > 15m)
       │                   │
       ▼                   ▼
regression_dataset.parquet  classification_dataset.parquet
       │                   │
       └─────────┬─────────┘
                 ▼
      preprocessing_report.json
```

1. **`railway_cleaned.parquet`**: Deduplicated, chronologically sorted station events with standardized station codes, train types, and unified `Asia/Kolkata` datetimes.
2. **`regression_dataset.parquet`**: Feature matrix with target `delay_minutes` (continuous numeric).
3. **`classification_dataset.parquet`**: Feature matrix with target `is_delayed` (binary integer: $0 \le 15$ min, $1 > 15$ min).
4. **`preprocessing_report.json`**: Audited record counts, null rates, outlier boundaries, and schema fingerprints.
