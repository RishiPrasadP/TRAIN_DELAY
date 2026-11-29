# Data Preprocessing Specification & Pipeline

This document defines the 13-stage data preprocessing pipeline converting raw railway records into machine-learning-ready datasets.

---

## 1. Preprocessing Pipeline Architecture

The pipeline in `ml_training/preprocess_pipeline.py` executes the following sequence:

1. **Load Raw Datasets**: Ingests raw CSV and Parquet files from `data/raw/`.
2. **Schema & Provenance Inspection**: Verifies expected schema and column data types.
3. **Column Standardization**: Maps column names to standardized snake_case format (`train_number`, `station_code`, `scheduled_arrival`, `actual_arrival`, etc.).
4. **Timezone Standardization**: Converts all timestamps into `Asia/Kolkata` (IST, UTC+05:30).
5. **Deduplication**: Removes redundant rows matching `(train_number, journey_date, station_code, stop_sequence)`.
6. **Journey Status Classification**: Categorizes trips as `COMPLETED`, `DIVERTED`, `CANCELLED`, or `INCOMPLETE`. Only completed valid runs are retained for delay modeling.
7. **Missing Timestamp Handling**: Rows lacking both scheduled and actual timestamps are safely isolated. Missing actual timestamps are retained as missing (not imputed as zero).
8. **Chronological Validation**: Enforces $T_{\text{arr}} \le T_{\text{dep}}$ and monotonically increasing stop sequences along the route.
9. **Delay Unit Normalization**: Ensures all arrival and departure delays are strictly represented in minutes (positive for late, negative for early).
10. **Outlier & Anomaly Detection**:
    - Flags delays $< -60$ min or $> 720$ min (12 hours) for inspection.
    - Dwell times $> 120$ min verified against scheduled commercial halts.
11. **Identifier Validation**: Verifies 5-digit Indian Railway train numbers and 2-to-4 character IR station codes.
12. **Weather Feature Fusion**: Merges temperature, rainfall, humidity, and wind speed by station location and scheduled arrival hour.
13. **Target Matrix Export**: Produces:
    - `railway_cleaned.parquet`
    - `regression_dataset.parquet` (target: `delay_minutes`)
    - `classification_dataset.parquet` (target: `is_delayed`: 1 if $> 15$m, else 0)
    - `preprocessing_report.json`

---

## 2. Target Leakage Prevention Rules

To guarantee valid operational predictions:
- No target stop actual timestamps are ever used as input features.
- Previous-station observed delays and rolling stats are computed strictly using stops sequenced *prior* to the current station.
- Historical train and station averages are computed strictly using historical trips occurring *prior* to the journey date.
