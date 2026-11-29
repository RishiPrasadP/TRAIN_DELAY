import pytest
from app.core.config import settings

def test_health_check(client):
    """Test standard health check endpoint."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data
    assert data["environment"] == settings.ENVIRONMENT

def test_readiness_probe(client):
    """Test Kubernetes/Docker readiness probe."""
    response = client.get("/api/v1/ready")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ("ready", "degraded")
    assert "database" in data
    assert "ml_models" in data

def test_integrations_status(client):
    """Test external adapters status endpoint (weather, railway status)."""
    response = client.get("/api/v1/integrations/status")
    assert response.status_code == 200
    data = response.json()
    assert "weather_adapter" in data
    assert "railway_adapter" in data

def test_cors_preflight(client):
    """Test CORS headers on OPTIONS or GET requests."""
    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET"
        }
    )
    assert response.status_code in (200, 204)
    assert response.headers.get("access-control-allow-origin") in ("*", "http://localhost:5173")

def test_invalid_jwt_token(client):
    """Test rejected request with bogus JWT token."""
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"}
    )
    assert response.status_code == 401
    assert "detail" in response.json()
