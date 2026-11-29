"""
Model Evaluation and Comparative Report Script.
Evaluates both arrival and departure saved artifacts against test holdouts.
"""
import os
import json
import joblib
import pandas as pd
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

def evaluate_models():
    data_path = "backend/data/train_delay_synthetic_ml.csv"
    if not os.path.exists(data_path):
        print(f"Data file not found at {data_path}. Run generate_synthetic_training_data.py first.")
        return

    df = pd.read_csv(data_path)
    df["timestamp"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values("timestamp").reset_index(drop=True)

    # Test holdout (last 15%)
    test_start = int(len(df) * 0.85)
    test_df = df.iloc[test_start:]

    artifacts_dir = "backend/artifacts/models"
    arr_model_path = os.path.join(artifacts_dir, "arrival_delay_model_v1.joblib")
    dep_model_path = os.path.join(artifacts_dir, "departure_delay_model_v1.joblib")

    print("\n=================================================================")
    print("RAILPULSE AI - ML MODEL EVALUATION REPORT (SYNTHETIC BENCHMARK)")
    print("=================================================================")

    if os.path.exists(arr_model_path):
        arr_pipeline = joblib.load(arr_model_path)
        arr_preds = arr_pipeline.predict(test_df)
        arr_mae = mean_absolute_error(test_df["arrival_delay_minutes"], arr_preds)
        arr_rmse = root_mean_squared_error(test_df["arrival_delay_minutes"], arr_preds)
        arr_r2 = r2_score(test_df["arrival_delay_minutes"], arr_preds)
        print(f"Arrival Delay Model   -> MAE: {arr_mae:.2f} min | RMSE: {arr_rmse:.2f} min | R²: {arr_r2:.3f}")
    else:
        print(f"Arrival model artifact missing at {arr_model_path}")

    if os.path.exists(dep_model_path):
        dep_pipeline = joblib.load(dep_model_path)
        dep_preds = dep_pipeline.predict(test_df)
        dep_mae = mean_absolute_error(test_df["departure_delay_minutes"], dep_preds)
        dep_rmse = root_mean_squared_error(test_df["departure_delay_minutes"], dep_preds)
        dep_r2 = r2_score(test_df["departure_delay_minutes"], dep_preds)
        print(f"Departure Delay Model -> MAE: {dep_mae:.2f} min | RMSE: {dep_rmse:.2f} min | R²: {dep_r2:.3f}")
    else:
        print(f"Departure model artifact missing at {dep_model_path}")

    print("\nDISCLAIMER: These metrics reflect synthetic demonstration dataset evaluation.")
    print("They should never be claimed as actual Indian Railways / CRIS operational accuracy.\n")

if __name__ == "__main__":
    evaluate_models()
