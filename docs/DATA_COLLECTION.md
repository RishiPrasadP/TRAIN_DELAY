# Data Collection & Ingestion Architecture

This document describes the data ingestion pipeline, API adapters, source validation, and provenance tracking for RailPulse AI.

---

## 1. Approved Data Sources

### Primary Railway Telemetry Dataset
- **Repository**: `https://huggingface.co/datasets/pjay-in/indian-railways-delays`
- **License**: Creative Commons Attribution 4.0 International (CC BY 4.0)
- **Publisher**: pjay-in
- **Ingestion Modes**:
  1. *Direct Stream/Download*: Fetches Parquet/CSV shards directly from the Hugging Face hub repository.
  2. *Corridor Benchmark Partitioning*: Extracts Southern Railway (SR) and Indian mainline segments (*MAS, MS, TBM, CGL, MDU, SBC, etc.*).
  3. *Offline Verified Shard*: Caches verified raw shards in `data/raw/` for reproducible offline processing.

### Secondary Weather API
- **Provider**: Open-Meteo Historical Weather API (`https://open-meteo.com/en/docs/historical-weather-api`)
- **License**: CC BY 4.0
- **Variables**: `temperature_2m`, `relative_humidity_2m`, `precipitation`, `wind_speed_10m`, `weather_code`
- **Methodology**: Hourly aggregation matched with scheduled station arrival/departure timestamps and station junction coordinates.
- **Rate Limit & Caching**: Cached locally in SQLite / Parquet by `(station_code, date, hour)` to avoid repeated external calls.

---

## 2. Ingestion Rules & Data Integrity

1. **Explicit Data Separation**:
   - Telemetry from the 2026 NTES live stream is tagged with `source_configuration: "2026_NTES"`.
   - Historical aggregate logs from 2025–2026 are tagged with `source_configuration: "2025_2026_HISTORICAL"`.
2. **Reported vs. Estimated Arrival Quality**:
   - Stations with physical track circuit clearance or GPS loco logs are marked `reporting_quality: "REPORTED"`.
   - In-advance extrapolated times are marked `reporting_quality: "ESTIMATED"`.
3. **Missing Value Invariance**:
   - Missing actual arrival timestamps are marked `NaN`.
   - **Never defaulted to 0.0 or on-time**.
4. **Timezone Normalization**:
   - All datetime strings are parsed and localized into Indian Standard Time (`Asia/Kolkata`, UTC+05:30).
