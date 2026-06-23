import pytest
from fastapi.testclient import TestClient
from wps_backend.database import SessionLocal
from wps_backend.models import DBContactSubmission
from wps_backend.main import app

client = TestClient(app)

@pytest.fixture(autouse=True)
def cleanup_contact_submissions():
    db = SessionLocal()
    db.query(DBContactSubmission).delete()
    db.commit()
    db.close()
    yield
    db = SessionLocal()
    db.query(DBContactSubmission).delete()
    db.commit()
    db.close()


def test_contact_submission_success():
    payload = {
        "name": "Jane Doe",
        "email": "jane@example.com",
        "phone": "+971500000000",
        "location": "Dubai, UAE",
        "company_name": "Acme Corp",
        "company_size": "11-50",
        "message": "We would like to request an enterprise demo."
    }
    
    response = client.post("/api/v1/contact/submit", json=payload)
    assert response.status_code == 200
    assert response.json()["status"] == "success"
    
    # Verify in DB
    db = SessionLocal()
    submission = db.query(DBContactSubmission).filter(DBContactSubmission.email == "jane@example.com").first()
    assert submission is not None
    assert submission.name == "Jane Doe"
    assert submission.company_name == "Acme Corp"
    assert submission.company_size == "11-50"
    assert submission.message == "We would like to request an enterprise demo."
    db.close()


def test_contact_submission_missing_required():
    # 'name' is missing
    payload = {
        "email": "jane@example.com",
        "company_name": "Acme Corp",
        "company_size": "11-50",
        "message": "Hello"
    }
    response = client.post("/api/v1/contact/submit", json=payload)
    assert response.status_code == 422  # validation error
