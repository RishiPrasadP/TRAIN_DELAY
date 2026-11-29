import pytest

def test_predict_arrival_delay(client, passenger_token, seed_data):
    """Test arrival delay prediction endpoint with realistic features."""
    payload = {
        "train_number": "12637",
        "origin_station_code": "MS",
        "destination_station_code": "MDU",
        "current_station_code": "TBM",
        "prior_delay_minutes": 10.0,
        "weather": "Rainy",
        "signal_hold": False,
        "time_slot": "Peak"
    }
    response = client.post(
        "/api/v1/predictions/arrival",
        json=payload,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "arrival_delay_minutes" in data
    assert "departure_delay_minutes" in data
    assert "classification" in data
    assert "confidence_score" in data
    assert "probability_distribution" in data
    assert "feature_contributions" in data
    assert "model_metadata" in data
    assert data["train_number"] == "12637"

def test_predict_departure_delay(client, passenger_token, seed_data):
    """Test departure delay prediction endpoint."""
    payload = {
        "train_number": "12637",
        "origin_station_code": "MS",
        "destination_station_code": "MDU",
        "current_station_code": "TBM",
        "prior_delay_minutes": 12.0,
        "weather": "Clear",
        "signal_hold": True
    }
    response = client.post(
        "/api/v1/predictions/departure",
        json=payload,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "departure_delay_minutes" in data
    assert "classification" in data

def test_predict_both_delays(client, passenger_token, seed_data):
    """Test joint arrival & departure prediction endpoint."""
    payload = {
        "train_number": "12637",
        "origin_station_code": "MS",
        "destination_station_code": "MDU",
        "current_station_code": "TBM",
        "prior_delay_minutes": 5.0,
        "weather": "Clear",
        "signal_hold": False,
        "target": "both"
    }
    response = client.post(
        "/api/v1/predictions/both",
        json=payload,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "arrival_delay_minutes" in data
    assert "departure_delay_minutes" in data
    assert data["train_number"] == "12637"

def test_prediction_history_and_ownership(client, passenger_token, second_passenger_token, seed_data):
    """Test that passengers only view their own prediction history."""
    payload = {
        "train_number": "12637",
        "origin_station_code": "MS",
        "destination_station_code": "MDU",
        "current_station_code": "TBM",
        "prior_delay_minutes": 5.0
    }
    pred_res = client.post(
        "/api/v1/predictions/arrival",
        json=payload,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert pred_res.status_code == 200
    prediction_id = pred_res.json()["id"]

    # First passenger can access history and detail
    hist_res = client.get(
        "/api/v1/predictions/history",
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert hist_res.status_code == 200
    history_ids = [p["id"] for p in hist_res.json()]
    assert prediction_id in history_ids

    # Second passenger cannot see first passenger's prediction in their history
    hist2_res = client.get(
        "/api/v1/predictions/history",
        headers={"Authorization": f"Bearer {second_passenger_token}"}
    )
    assert hist2_res.status_code == 200
    history2_ids = [p["id"] for p in hist2_res.json()]
    assert prediction_id not in history2_ids

    # Second passenger cannot fetch first passenger's prediction by id (403)
    get_res = client.get(
        f"/api/v1/predictions/{prediction_id}",
        headers={"Authorization": f"Bearer {second_passenger_token}"}
    )
    assert get_res.status_code == 403
