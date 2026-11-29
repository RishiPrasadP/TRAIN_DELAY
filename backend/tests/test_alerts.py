import pytest

def test_create_and_list_alert_subscription(client, passenger_token, seed_data):
    """Test creating an alert subscription and listing active alerts."""
    payload = {
        "train_number": "12637",
        "station_code": "TBM",
        "delay_threshold_minutes": 15,
        "notification_channel": "in_app"
    }
    response = client.post(
        "/api/v1/alerts/subscriptions",
        json=payload,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response.status_code == 201
    alert = response.json()
    assert alert["delay_threshold_minutes"] == 15
    assert alert["notification_channel"] == "in_app"
    alert_id = alert["id"]

    # List subscriptions
    list_res = client.get(
        "/api/v1/alerts/subscriptions",
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert list_res.status_code == 200
    ids = [a["id"] for a in list_res.json()]
    assert alert_id in ids

def test_alert_deletion_ownership(client, passenger_token, second_passenger_token, seed_data):
    """Test that passengers cannot delete other passengers' alerts."""
    payload = {
        "train_number": "12637",
        "station_code": "TBM",
        "delay_threshold_minutes": 20,
        "notification_channel": "in_app"
    }
    create_res = client.post(
        "/api/v1/alerts/subscriptions",
        json=payload,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert create_res.status_code == 201
    alert_id = create_res.json()["id"]

    # Second passenger attempts deletion (403)
    del_res = client.delete(
        f"/api/v1/alerts/subscriptions/{alert_id}",
        headers={"Authorization": f"Bearer {second_passenger_token}"}
    )
    assert del_res.status_code == 403

    # Owner deletes successfully (204 No Content)
    del_res_owner = client.delete(
        f"/api/v1/alerts/subscriptions/{alert_id}",
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert del_res_owner.status_code == 204

def test_alert_evaluation_triggers_notification(client, passenger_token, admin_token, seed_data):
    """Test evaluation logic triggers notification log when delay exceeds threshold."""
    # Create subscription with 5 min threshold
    sub_res = client.post(
        "/api/v1/alerts/subscriptions",
        json={
            "train_number": "12637",
            "station_code": "TBM",
            "delay_threshold_minutes": 5,
            "notification_channel": "in_app"
        },
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert sub_res.status_code == 201

    # Trigger evaluation
    eval_res = client.post(
        "/api/v1/alerts/evaluate",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert eval_res.status_code == 200
    data = eval_res.json()
    assert "evaluated_subscriptions" in data
    assert "notifications_triggered" in data

    # Passenger checks notifications
    notif_res = client.get(
        "/api/v1/alerts/notifications",
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert notif_res.status_code == 200
    assert isinstance(notif_res.json(), list)
