# RailPulse AI — Machine Learning Model Training & Evaluation

This directory contains offline ML training workflows for train arrival and departure delay forecasting.

## Architecture

- **Models**: Scikit-Learn `RandomForestRegressor` and `XGBoostRegressor`
- **Targets**:
  - `arrival_delay_minutes`
  - `departure_delay_minutes`
- **Features**:
  - Categorical: `train_type`, `station_code`, `train_number`
  - Numerical: `hour`, `day_of_week`, `is_weekend`, `is_peak`, `temperature_c`, `rainfall_mm`, `is_wet_rail`, `signal_hold`, `prior_delay_minutes`
- **Data Splitting**: Strict chronological split (70% Train, 15% Validation, 15% Test) to prevent temporal data leakage.
- **Artifacts**: Persisted as unified Scikit-Learn `Pipeline` instances (`.joblib`) including feature transformations and regression estimators.

## Usage

1. Generate synthetic dataset:
   ```bash
   python generate_synthetic_training_data.py
   ```
2. Train arrival delay model:
   ```bash
   python train_arrival.py
   ```
3. Train departure delay model:
   ```bash
   python train_departure.py
   ```
4. Run evaluation:
   ```bash
   python evaluate.py
   ```

## Disclaimer

All models trained in this development environment utilize **synthetic/simulated data**. The accuracy and metrics do not represent real-world Indian Railways / CRIS performance.
