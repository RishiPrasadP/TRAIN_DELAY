import pytest

def test_list_stations(client, seed_data):
    """Test listing stations."""
    response = client.get("/api/v1/stations")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    station_codes = [s["code"] for s in data]
    assert "MS" in station_codes
    assert "TBM" in station_codes

def test_create_station_admin_only(client, admin_token, passenger_token):
    """Test station creation requires admin role."""
    new_station = {
        "code": "TST_STN",
        "name": "Test Junction Hub",
        "division": "MAS",
        "zone": "SR",
        "platform_count": 6
    }
    # Passenger fails
    res_pass = client.post(
        "/api/v1/stations",
        json=new_station,
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert res_pass.status_code == 403

    # Admin succeeds
    res_admin = client.post(
        "/api/v1/stations",
        json=new_station,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert res_admin.status_code == 201
    assert res_admin.json()["code"] == "TST_STN"

def test_list_trains_and_filtering(client, seed_data):
    """Test listing trains with filters."""
    response = client.get("/api/v1/trains?search=Pandian")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert data[0]["train_number"] == "12637"

def test_get_train_details_by_number(client, seed_data):
    """Test getting single train details including timetable schedule."""
    response = client.get("/api/v1/trains/12637")
    assert response.status_code == 200
    data = response.json()
    assert data["train_number"] == "12637"
    assert data["name"] == "Pandian Superfast Express"
    assert len(data["stops"]) >= 4

def test_get_train_schedule(client, seed_data):
    """Test getting train timetable directly."""
    response = client.get("/api/v1/schedules/train/12637")
    assert response.status_code == 200
    schedules = response.json()
    assert isinstance(schedules, list)
    assert len(schedules) >= 4
    assert schedules[0]["station_code"] == "MS"
    assert schedules[0]["stop_sequence"] == 1

def test_create_and_update_train_admin(client, admin_token, seed_data):
    """Test admin creating and updating train metadata."""
    train_payload = {
        "train_number": "12699",
        "name": "Test Express Spec",
        "train_type": "Superfast Express",
        "priority": "HIGH-PRIORITY",
        "origin_station_id": seed_data["ms"].id,
        "destination_station_id": seed_data["mdu"].id,
        "distance_km": 497.0,
        "max_mps": 110,
        "coaches_info": "22 Coaches",
        "loco_info": "WAP-7",
        "route_name": "Chord Line DN"
    }
    create_res = client.post(
        "/api/v1/trains",
        json=train_payload,
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert create_res.status_code == 201
    created_train = create_res.json()
    assert created_train["train_number"] == "12699"

    # Update train
    update_res = client.put(
        "/api/v1/trains/12699",
        json={"priority": "CRITICAL", "max_mps": 120},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert update_res.status_code == 200
    assert update_res.json()["priority"] == "CRITICAL"
    assert update_res.json()["max_mps"] == 120

def test_search_train_routes(client, seed_data):
    """Test searching routes between two stations."""
    response = client.get("/api/v1/routes/search?origin=MS&destination=MDU")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert data[0]["train"]["train_number"] == "12637"
