import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock
from sqlalchemy.exc import OperationalError

from wps_backend.main import app
from wps_backend.main import get_db

client = TestClient(app)

def test_ready_endpoint():
    resp = client.get("/ready")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ready"}

def test_health_endpoint_healthy():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "healthy", "database": "connected"}

def test_health_endpoint_unhealthy():
    # Create a mock database session that raises an OperationalError on execute
    mock_db = MagicMock()
    mock_db.execute.side_effect = OperationalError("mock_statement", "mock_params", Exception("DB Connection Refused"))
    
    # Override get_db dependency
    def get_db_override():
        try:
            yield mock_db
        finally:
            pass
            
    app.dependency_overrides[get_db] = get_db_override
    try:
        resp = client.get("/health")
        assert resp.status_code == 503
        assert "Database connection failed" in resp.json()["detail"]
    finally:
        app.dependency_overrides.clear()
