import os
# Ensure JWT_SECRET is set in environment before importing main app
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"

import pytest
from fastapi.testclient import TestClient
import jwt
import bcrypt
import json
from wps_backend.database import SessionLocal
from wps_backend.models import (
    DBTenant, DBUser, DBRole, DBRequestedTransaction, 
    DBRewardClaim, DBAuditLog, DBDepartmentBudget, DBIncentiveCampaign
)
from wps_backend.main import app

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    db = SessionLocal()
    # Clear tables
    db.query(DBRequestedTransaction).delete()
    db.query(DBRewardClaim).delete()
    db.query(DBAuditLog).delete()
    db.query(DBDepartmentBudget).delete()
    db.query(DBIncentiveCampaign).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()

    # Create Roles
    superadmin_role = DBRole(id="role-superadmin", name="superadmin", permissions=json.dumps(["ALL"]))
    cfo_role = DBRole(id="role-cfo", name="cfo", permissions=json.dumps(["VIEW_LEDGER", "APPROVE_PAYROLL"]))
    employee_role = DBRole(id="role-employee", name="employee", permissions=json.dumps(["VIEW_SELF"]))
    db.add_all([superadmin_role, cfo_role, employee_role])
    db.commit()

    # Create Tenants
    tide_tenant = DBTenant(id="tenant-tide", name="Tide Bank", api_key="tide-key")
    abcdl_tenant = DBTenant(id="tenant-abcdl", name="ABCDL", api_key="abcdl-key")
    db.add_all([tide_tenant, abcdl_tenant])
    db.commit()

    # Create Users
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
    tide_employee = DBUser(
        id="user-tide-emp",
        emp_id="EMP-101",
        name="Karthik Tide",
        email="karthik@tide.com",
        department="Engineering",
        role_id="role-employee",
        password_hash=pwd_hash,
        tenant_id="tenant-tide"
    )
    abcdl_admin = DBUser(
        id="user-abcdl-admin",
        emp_id="EMP-200",
        name="Emily ABCDL",
        email="emily@abcdl.com",
        department="Executive",
        role_id="role-superadmin",
        password_hash=pwd_hash,
        tenant_id="tenant-abcdl"
    )
    db.add_all([tide_admin, tide_employee, abcdl_admin])
    db.commit()
    db.close()
    
    yield

    # Clean up again
    db = SessionLocal()
    db.query(DBRequestedTransaction).delete()
    db.query(DBRewardClaim).delete()
    db.query(DBAuditLog).delete()
    db.query(DBDepartmentBudget).delete()
    db.query(DBIncentiveCampaign).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()
    db.close()


def test_password_hash_verification():
    db = SessionLocal()
    user = db.query(DBUser).filter(DBUser.email == "alex@tide.com").first()
    assert user is not None
    assert bcrypt.checkpw(b"pwd123", user.password_hash.encode("utf-8"))
    assert not bcrypt.checkpw(b"wrongpwd", user.password_hash.encode("utf-8"))
    db.close()


def test_token_issuance_and_identity_check():
    # Login as Tide Admin
    payload = {"email": "alex@tide.com", "password": "pwd123"}
    resp = client.post("/api/auth/login", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "token" in data
    token = data["token"]

    # Decode and check claims
    decoded = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=["HS256"])
    assert decoded["id"] == "user-tide-admin"
    assert decoded["tenantId"] == "tenant-tide"
    assert decoded["role"] == "superadmin"

    # Get /api/auth/me
    headers = {"Authorization": f"Bearer {token}"}
    me_resp = client.get("/api/auth/me", headers=headers)
    assert me_resp.status_code == 200
    me_data = me_resp.json()
    assert me_data["empId"] == "EMP-100"
    assert me_data["tenantName"] == "Tide Bank"


def test_token_expiration_enforcement():
    # Generate expired token
    import datetime
    token_payload = {
        "id": "user-tide-admin",
        "empId": "EMP-100",
        "role": "superadmin",
        "department": "Executive",
        "tenantId": "tenant-tide",
        "exp": datetime.datetime.utcnow() - datetime.timedelta(seconds=1)
    }
    expired_token = jwt.encode(token_payload, os.environ["JWT_SECRET"], algorithm="HS256")

    # Access identity endpoint with expired token
    headers = {"Authorization": f"Bearer {expired_token}"}
    resp = client.get("/api/auth/me", headers=headers)
    assert resp.status_code == 401
    assert "expired" in resp.json()["detail"].lower()


def test_cross_tenant_isolation_and_auth_bypass():
    # 1. Obtain token for Tide Admin and ABCDL Admin
    tide_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    tide_token = tide_resp.json()["token"]
    
    abcdl_resp = client.post("/api/auth/login", json={"email": "emily@abcdl.com", "password": "pwd123"})
    abcdl_token = abcdl_resp.json()["token"]

    tide_headers = {"Authorization": f"Bearer {tide_token}"}
    abcdl_headers = {"Authorization": f"Bearer {abcdl_token}"}

    # 2. Tide Admin creates a reward claim
    claim_payload = {
        "code": "RWD-TIDE-101",
        "name": "Tide Voucher",
        "category": "Gift",
        "points": 500
    }
    create_resp = client.post("/api/rewards/claims", json=claim_payload, headers=tide_headers)
    assert create_resp.status_code == 201

    # 3. ABCDL Admin queries claims. Should NOT see Tide claim.
    claims_resp = client.get("/api/rewards/claims", headers=abcdl_headers)
    assert claims_resp.status_code == 200
    claims = claims_resp.json()
    assert len(claims) == 0  # Segregation works!

    # 4. ABCDL Admin queries Tide claims. Should see their own (empty).
    tide_claims_resp = client.get("/api/rewards/claims", headers=tide_headers)
    assert len(tide_claims_resp.json()) == 1

    # 5. Auth Bypass Try: ABCDL Admin attempts to approve Tide claim by code
    approve_resp = client.post("/api/rewards/claims/RWD-TIDE-101/approve", headers=abcdl_headers)
    assert approve_resp.status_code == 404  # Claim code not found for this tenant

    # 6. Auth Bypass Try: Tide Employee attempts to approve Tide claim (lacks ALL permission)
    emp_login = client.post("/api/auth/login", json={"email": "karthik@tide.com", "password": "pwd123"})
    emp_token = emp_login.json()["token"]
    emp_headers = {"Authorization": f"Bearer {emp_token}"}
    
    emp_approve_resp = client.post("/api/rewards/claims/RWD-TIDE-101/approve", headers=emp_headers)
    assert emp_approve_resp.status_code == 403  # Forbidden: Requires ALL permission


def test_api_key_auth_check():
    # Access employees endpoint with Tide API key
    headers = {"X-API-Key": "tide-key"}
    resp = client.get("/api/hrms/employees", headers=headers)
    assert resp.status_code == 200
    # Returns employee list under Tide (which has 2 seeded users)
    data = resp.json()
    assert len(data) == 2


def test_cryptographic_audit_log_endpoint():
    tide_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    tide_token = tide_resp.json()["token"]
    headers = {"Authorization": f"Bearer {tide_token}"}

    payload = {
        "action": "CLAIM_REWARD",
        "resource": "claim-uuid",
        "details": {"points": 100}
    }
    resp = client.post("/api/audit/log", json=payload, headers=headers)
    assert resp.status_code == 201
    data = resp.json()
    assert "cryptographicHash" in data
    assert len(data["cryptographicHash"]) == 64  # SHA-256 hex is 64 chars

    # Verify matching hash calculation
    import hashlib
    # details in compact JSON string format matching backend
    details_str = json.dumps(payload["details"], separators=(',', ':'))
    prev_hash = "0" * 64
    raw_content = f"{prev_hash}|||CLAIM_REWARD|||claim-uuid|||{details_str}|||tenant-tide"
    expected_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()
    assert data["cryptographicHash"] == expected_hash


def test_worm_chain_verification_and_tamper_detection():
    import time
    import hashlib
    
    tide_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    tide_token = tide_resp.json()["token"]
    headers = {"Authorization": f"Bearer {tide_token}"}

    # Helper function to verify chain
    def verify_db_chain(db_session, tenant_id):
        # Query the DB directly, sorted by timestamp asc
        logs = db_session.query(DBAuditLog).filter(DBAuditLog.tenant_id == tenant_id).order_by(DBAuditLog.timestamp.asc()).all()
        current_prev_hash = "0" * 64
        for log in logs:
            details_dict = json.loads(log.details) if isinstance(log.details, str) else log.details
            details_str = json.dumps(details_dict, separators=(',', ':'))
            raw_content = f"{current_prev_hash}|||{log.action}|||{log.resource or ''}|||{details_str}|||{log.tenant_id}"
            expected_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()
            if log.cryptographic_hash != expected_hash:
                return False
            current_prev_hash = log.cryptographic_hash
        return True

    # 1. Create three logs sequentially with a tiny delay to ensure distinct timestamps
    log_payloads = [
        {"action": "ACTION_ONE", "resource": "res-1", "details": {"val": 1}},
        {"action": "ACTION_TWO", "resource": "res-2", "details": {"val": 2}},
        {"action": "ACTION_THREE", "resource": "res-3", "details": {"val": 3}}
    ]
    
    for payload in log_payloads:
        resp = client.post("/api/audit/log", json=payload, headers=headers)
        assert resp.status_code == 201
        time.sleep(0.05)  # Sleep 50ms to guarantee timestamp separation

    db = SessionLocal()
    try:
        # Verify that the initial chain is perfectly valid
        assert verify_db_chain(db, "tenant-tide") is True

        # Fetch the logs so we can delete the middle one
        logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == "tenant-tide").order_by(DBAuditLog.timestamp.asc()).all()
        assert len(logs) == 3

        # 2. Tamper: Delete the middle row (index 1)
        middle_log_id = logs[1].id
        db.query(DBAuditLog).filter(DBAuditLog.id == middle_log_id).delete()
        db.commit()

        # 3. Assert that chain verification now fails
        assert verify_db_chain(db, "tenant-tide") is False
    finally:
        db.close()

