import os
# Ensure JWT_SECRET is set in environment before importing main app
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"

import pytest
import time
import json
from fastapi.testclient import TestClient
from wps_backend.database import SessionLocal
from wps_backend.models import (
    DBTenant, DBUser, DBRole, DBAuditLog
)
from wps_backend.main import app
from wps_backend.audit import verify_audit_chain

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    db = SessionLocal()
    # Clear tables
    db.query(DBAuditLog).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()

    # Create Roles
    superadmin_role = DBRole(id="role-superadmin", name="superadmin", permissions=json.dumps(["ALL"]))
    db.add(superadmin_role)
    db.commit()

    # Create Tenants
    tide_tenant = DBTenant(id="tenant-tide", name="Tide Bank", api_key="tide-key")
    db.add(tide_tenant)
    db.commit()

    # Create Users
    import bcrypt
    pwd_hash = bcrypt.hashpw(b"pwd123", bcrypt.gensalt()).decode("utf-8")
    tide_admin = DBUser(
        id="user-tide-admin",
        emp_id="EMP-100",
        name="Alex Tide",
        email="alex@tide.com",
        department="Executive",
        role_id="role-superadmin",
        password_hash=pwd_hash,
        tenant_id="tenant-tide"
    )
    db.add(tide_admin)
    db.commit()
    db.close()
    
    yield

    db = SessionLocal()
    db.query(DBAuditLog).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()
    db.close()


def test_audit_verification_endpoint_success():
    tide_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    tide_token = tide_resp.json()["token"]
    headers = {"Authorization": f"Bearer {tide_token}"}

    # 1. Create a few logs
    log_payloads = [
        {"action": "ACTION_A", "resource": "res-A", "details": {"d": 1}},
        {"action": "ACTION_B", "resource": "res-B", "details": {"d": 2}},
        {"action": "ACTION_C", "resource": "res-C", "details": {"d": 3}}
    ]

    for payload in log_payloads:
        resp = client.post("/api/audit/log", json=payload, headers=headers)
        assert resp.status_code == 201
        time.sleep(0.05)

    # 2. Trigger verification via manual POST endpoint
    verify_resp = client.post("/api/v1/audit/verify", headers=headers)
    assert verify_resp.status_code == 200
    assert verify_resp.json()["valid"] is True
    assert verify_resp.json()["broken_at_id"] is None


def test_audit_verification_detects_deletion():
    tide_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    tide_token = tide_resp.json()["token"]
    headers = {"Authorization": f"Bearer {tide_token}"}

    # Create logs
    log_payloads = [
        {"action": "ACTION_A", "resource": "res-A", "details": {"d": 1}},
        {"action": "ACTION_B", "resource": "res-B", "details": {"d": 2}},
        {"action": "ACTION_C", "resource": "res-C", "details": {"d": 3}}
    ]

    for payload in log_payloads:
        resp = client.post("/api/audit/log", json=payload, headers=headers)
        assert resp.status_code == 201
        time.sleep(0.05)

    db = SessionLocal()
    try:
        logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == "tenant-tide").order_by(DBAuditLog.timestamp.asc()).all()
        assert len(logs) == 3
        
        # Delete middle log
        middle_log_id = logs[1].id
        third_log_id = logs[2].id
        db.query(DBAuditLog).filter(DBAuditLog.id == middle_log_id).delete()
        db.commit()

        # Run verification check manually
        is_valid, broken_id = verify_audit_chain(db)
        assert is_valid is False
        # The chain breaks at the third log because it expected the hash of the middle log as prev_hash
        assert broken_id == third_log_id

        # Trigger via endpoint
        verify_resp = client.post("/api/v1/audit/verify", headers=headers)
        assert verify_resp.status_code == 200
        assert verify_resp.json()["valid"] is False
        assert verify_resp.json()["broken_at_id"] == third_log_id
    finally:
        db.close()


def test_audit_verification_detects_alteration():
    tide_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    tide_token = tide_resp.json()["token"]
    headers = {"Authorization": f"Bearer {tide_token}"}

    # Create logs
    log_payloads = [
        {"action": "ACTION_A", "resource": "res-A", "details": {"d": 1}},
        {"action": "ACTION_B", "resource": "res-B", "details": {"d": 2}},
        {"action": "ACTION_C", "resource": "res-C", "details": {"d": 3}}
    ]

    for payload in log_payloads:
        resp = client.post("/api/audit/log", json=payload, headers=headers)
        assert resp.status_code == 201
        time.sleep(0.05)

    db = SessionLocal()
    try:
        logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == "tenant-tide").order_by(DBAuditLog.timestamp.asc()).all()
        assert len(logs) == 3
        
        # Alter middle log details
        middle_log = logs[1]
        middle_log.details = json.dumps({"d": 99})
        db.commit()

        # Run verification check manually
        is_valid, broken_id = verify_audit_chain(db)
        assert is_valid is False
        # The chain breaks at the middle log itself because its recomputed hash doesn't match its stored hash
        assert broken_id == middle_log.id

        # Trigger via endpoint
        verify_resp = client.post("/api/v1/audit/verify", headers=headers)
        assert verify_resp.status_code == 200
        assert verify_resp.json()["valid"] is False
        assert verify_resp.json()["broken_at_id"] == middle_log.id
    finally:
        db.close()


def test_audit_export_tenant_isolation_and_filters():
    # 1. Setup second tenant and user
    db = SessionLocal()
    import bcrypt
    pwd_hash = bcrypt.hashpw(b"pwd123", bcrypt.gensalt()).decode("utf-8")
    
    # Create second tenant
    other_tenant = DBTenant(id="tenant-other", name="Other Corp", api_key="other-key")
    db.add(other_tenant)
    
    # Create role if not exists
    superadmin_role = db.query(DBRole).filter(DBRole.name == "superadmin").first()
    
    other_admin = DBUser(
        id="user-other-admin",
        emp_id="EMP-200",
        name="Bob Other",
        email="bob@other.com",
        department="Executive",
        role_id=superadmin_role.id,
        password_hash=pwd_hash,
        tenant_id="tenant-other"
    )
    db.add(other_admin)
    db.commit()
    db.close()
    
    # 2. Get tokens for both admins
    tide_login = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"}).json()
    tide_headers = {"Authorization": f"Bearer {tide_login['token']}"}
    
    other_login = client.post("/api/auth/login", json={"email": "bob@other.com", "password": "pwd123"}).json()
    other_headers = {"Authorization": f"Bearer {other_login['token']}"}
    
    # 3. Create logs for Tide (Tenant A)
    client.post("/api/audit/log", json={"action": "TIDE_ACT_1", "resource": "res-1", "details": {"val": 1}}, headers=tide_headers)
    client.post("/api/audit/log", json={"action": "TIDE_ACT_2", "resource": "res-2", "details": {"val": 2}}, headers=tide_headers)
    client.post("/api/audit/log", json={"action": "TIDE_ACT_3", "resource": "res-3", "details": {"val": 3}}, headers=tide_headers)
    
    # Create logs for Other (Tenant B)
    client.post("/api/audit/log", json={"action": "OTHER_ACT_1", "resource": "res-4", "details": {"val": 4}}, headers=other_headers)
    
    # 4. Enforce tenant isolation via export
    tide_export = client.get("/api/v1/audit/export", headers=tide_headers).json()
    assert "logs" in tide_export
    # Should only return Tide's 3 logs
    assert len(tide_export["logs"]) == 3
    for log in tide_export["logs"]:
        assert "TIDE_ACT" in log["action"]
        
    other_export = client.get("/api/v1/audit/export", headers=other_headers).json()
    assert "logs" in other_export
    # Should only return Other's 1 log
    assert len(other_export["logs"]) == 1
    assert other_export["logs"][0]["action"] == "OTHER_ACT_1"
    
    # 5. Manually edit Tide's log timestamps in DB to test date range filtering
    db = SessionLocal()
    from datetime import datetime
    tide_logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == "tenant-tide").order_by(DBAuditLog.timestamp.asc()).all()
    assert len(tide_logs) == 3
    
    tide_logs[0].timestamp = datetime.strptime("2026-06-01 12:00:00", "%Y-%m-%d %H:%M:%S")
    tide_logs[1].timestamp = datetime.strptime("2026-06-10 12:00:00", "%Y-%m-%d %H:%M:%S")
    tide_logs[2].timestamp = datetime.strptime("2026-06-20 12:00:00", "%Y-%m-%d %H:%M:%S")
    db.commit()
    db.close()
    
    # 6. Test start_date filtering
    start_resp = client.get("/api/v1/audit/export", params={"start_date": "2026-06-05"}, headers=tide_headers).json()
    # Should return logs from June 10 and June 20 (2 logs)
    assert len(start_resp["logs"]) == 2
    assert start_resp["logs"][0]["action"] == "TIDE_ACT_2"
    assert start_resp["logs"][1]["action"] == "TIDE_ACT_3"
    
    # 7. Test end_date filtering
    end_resp = client.get("/api/v1/audit/export", params={"end_date": "2026-06-15"}, headers=tide_headers).json()
    # Should return logs from June 1 and June 10 (2 logs)
    assert len(end_resp["logs"]) == 2
    assert end_resp["logs"][0]["action"] == "TIDE_ACT_1"
    assert end_resp["logs"][1]["action"] == "TIDE_ACT_2"
    
    # 8. Test both start_date and end_date filtering
    range_resp = client.get("/api/v1/audit/export", params={"start_date": "2026-06-05", "end_date": "2026-06-15"}, headers=tide_headers).json()
    # Should return only June 10 (1 log)
    assert len(range_resp["logs"]) == 1
    assert range_resp["logs"][0]["action"] == "TIDE_ACT_2"
    
    # 9. Test CSV format export
    csv_resp = client.get("/api/v1/audit/export", params={"format": "csv"}, headers=tide_headers)
    assert csv_resp.status_code == 200
    assert csv_resp.headers["content-type"] == "text/csv; charset=utf-8"
    csv_content = csv_resp.text
    assert "TIDE_ACT_1" in csv_content
    assert "TIDE_ACT_2" in csv_content
    assert "TIDE_ACT_3" in csv_content
    assert "cryptographic_hash" in csv_content
