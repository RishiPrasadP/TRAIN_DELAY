import pytest
from app.models.user import User

def test_passenger_registration_success(client):
    """Test new passenger registration."""
    payload = {
        "email": "unique_new_passenger@example.com",
        "password": "SecurePassword123!",
        "full_name": "Ravi Kumar"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "unique_new_passenger@example.com"
    assert data["full_name"] == "Ravi Kumar"
    assert data["role"] == "passenger"
    assert "id" in data

def test_duplicate_email_registration_fails(client, passenger_user):
    """Test duplicate registration returns 400 Bad Request."""
    payload = {
        "email": passenger_user.email,
        "password": "AnotherPassword123!",
        "full_name": "Duplicate User"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"].lower()

def test_registration_validation_error(client):
    """Test registration with invalid email or weak password."""
    payload = {
        "email": "not-an-email",
        "password": "short",
        "full_name": ""
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 422

def test_login_success(client, passenger_user):
    """Test login with valid credentials returns JWT token."""
    login_data = {
        "email": passenger_user.email,
        "password": "PassengerPass123!"
    }
    response = client.post("/api/v1/auth/login", json=login_data)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == passenger_user.email

def test_login_invalid_password(client, passenger_user):
    """Test login with incorrect password returns 401."""
    login_data = {
        "email": passenger_user.email,
        "password": "WrongPassword123!"
    }
    response = client.post("/api/v1/auth/login", json=login_data)
    assert response.status_code == 401
    assert "incorrect" in response.json()["detail"].lower()

def test_get_current_user_me(client, passenger_token, passenger_user):
    """Test fetching /auth/me with valid bearer token."""
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == passenger_user.email
    assert data["role"] == "passenger"

def test_admin_role_authorization_enforced(client, passenger_token, admin_token):
    """Test that passengers are forbidden from admin endpoints (403) while admins succeed."""
    response_passenger = client.get(
        "/api/v1/admin/users",
        headers={"Authorization": f"Bearer {passenger_token}"}
    )
    assert response_passenger.status_code == 403

    response_admin = client.get(
        "/api/v1/admin/users",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response_admin.status_code == 200
    assert isinstance(response_admin.json(), list)
