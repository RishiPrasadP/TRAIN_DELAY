"""
Synthetic Training Dataset Generator for Southern Railway Corridor Delay Models.
IMPORTANT NOTE:
All generated records are strictly synthetic/simulated for local development and offline ML pipeline verification.
They do not represent official Indian Railways / CRIS telemetry.
"""
import numpy as np
import pandas as pd
import datetime
import os

def generate_dataset(n_samples: int = 12000, output_path: str = "backend/data/train_delay_synthetic_ml.csv"):
    np.random.seed(42)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    train_numbers = ["12637", "20607", "12675", "12007", "16127", "40001", "12842"]
    train_types = {
        "12637": "Superfast Express",
        "20607": "Vande Bharat",
        "12675": "Superfast Express",
        "12007": "Shatabdi Express",
        "16127": "Mail / Express",
        "40001": "Suburban EMU",
        "12842": "Superfast Express"
    }
    stations = ["MAS", "BBQ", "MS", "MBM", "GDY", "TBM", "CGL", "AJJ", "KPD", "VM"]

    # Generate dates across 90 days chronologically
    start_date = datetime.datetime(2026, 1, 1, 6, 0)
    records = []

    for i in range(n_samples):
        # Chronological progression
        step_minutes = i * 11
        event_time = start_date + datetime.timedelta(minutes=step_minutes)
        
        train_num = np.random.choice(train_numbers)
        train_type = train_types[train_num]
        station = np.random.choice(stations)
        
        hour = event_time.hour
        day_of_week = event_time.weekday()  # 0=Mon, 6=Sun
        is_weekend = 1 if day_of_week in [5, 6] else 0
        is_peak = 1 if (8 <= hour <= 11) or (17 <= hour <= 21) else 0

        # Weather factors
        rainfall_mm = float(np.random.exponential(scale=2.5) if np.random.rand() > 0.75 else 0.0)
        temp_c = float(25.0 + 8.0 * np.sin(hour / 24 * np.pi) + np.random.normal(0, 1.5))
        is_wet_rail = 1 if rainfall_mm > 3.0 else 0

        # Interlocking & Congestion
        signal_hold = 1 if (station in ["TBM", "CGL", "BBQ"] and np.random.rand() > 0.70) else 0
        prior_delay = float(np.maximum(0, np.random.exponential(scale=6.0) if np.random.rand() > 0.50 else 0.0))

        # Target generation with physical logic + noise (avoiding direct leakage)
        # Base delay influenced by prior delay, signal hold, peak hours, rain
        base_arr_delay = (
            0.55 * prior_delay +
            (12.0 if signal_hold else 0.0) +
            (5.0 if is_peak else 0.0) +
            (4.0 if is_wet_rail else 0.0) +
            (-4.0 if train_type in ["Vande Bharat", "Shatabdi Express"] else 2.0) +
            np.random.normal(0, 2.5)
        )
        arr_delay = float(np.maximum(0.0, base_arr_delay))

        # Departure delay has dwell slack
        dwell_slack = 3.0 if is_peak else -1.5
        dep_delay = float(np.maximum(0.0, arr_delay + dwell_slack + np.random.normal(0, 1.8)))

        records.append({
            "timestamp": event_time.isoformat(),
            "train_number": train_num,
            "train_type": train_type,
            "station_code": station,
            "hour": hour,
            "day_of_week": day_of_week,
            "is_weekend": is_weekend,
            "is_peak": is_peak,
            "temperature_c": round(temp_c, 1),
            "rainfall_mm": round(rainfall_mm, 1),
            "is_wet_rail": is_wet_rail,
            "signal_hold": signal_hold,
            "prior_delay_minutes": round(prior_delay, 1),
            "arrival_delay_minutes": round(arr_delay, 1),
            "departure_delay_minutes": round(dep_delay, 1),
            "is_synthetic_demo": True
        })

    df = pd.DataFrame(records)
    # Sort chronologically
    df["timestamp"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values("timestamp").reset_index(drop=True)
    df.to_csv(output_path, index=False)
    print(f"✓ Generated {len(df)} synthetic training records at: {output_path}")
    return df

if __name__ == "__main__":
    generate_dataset()
