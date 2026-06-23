import os
# Ensure JWT_SECRET is set in environment before importing main app
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"

import pytest
import bcrypt
import json
from datetime import date, datetime, timedelta
from fastapi.testclient import TestClient
from wps_backend.database import SessionLocal, Base, engine
from wps_backend.models import (
    DBTenant, DBUser, DBRole, DBLeaveType, DBLeaveBalance, DBLeaveRequest,
    DBPublicHoliday, DBAuditLog, DBRewardClaim
)
from wps_backend.main import app
from wps_backend.leave_engine import (
    calculate_annual_leave_accrual,
    calculate_sick_leave_pay_tiers,
    check_public_holiday_collision
)
from wps_backend.audit import verify_audit_chain

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    db = SessionLocal()
    # Clean tables to ensure clean test environment
    db.query(DBLeaveRequest).delete()
    db.query(DBLeaveBalance).delete()
    db.query(DBLeaveType).delete()
    db.query(DBPublicHoliday).delete()
    db.query(DBAuditLog).delete()
    db.query(DBRewardClaim).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()

    # Create Roles
    superadmin_role = DBRole(id="role-superadmin", name="superadmin", permissions=json.dumps(["ALL"]))
    employee_role = DBRole(id="role-employee", name="employee", permissions=json.dumps([]))
    db.add(superadmin_role)
    db.add(employee_role)
    db.commit()

    # Create Tenants
    tenant_a = DBTenant(id="tenant-a", name="Tenant A", api_key="key-a")
    tenant_b = DBTenant(id="tenant-b", name="Tenant B", api_key="key-b")
    db.add(tenant_a)
    db.add(tenant_b)
    db.commit()

    # Create Users
    pwd_hash = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode("utf-8")
    
    # Tenant A admin
    admin_a = DBUser(
        id="user-admin-a",
        emp_id="EMP-A1",
        name="Alice Admin",
        email="alice@tenant-a.com",
        department="HR",
        role_id="role-superadmin",
        password_hash=pwd_hash,
        tenant_id="tenant-a",
        doj="2024-01-01",
        location="Dubai Office"
    )
    # Tenant A employee (service > 1 year)
    emp_a1 = DBUser(
        id="user-emp-a1",
        emp_id="EMP-A2",
        name="Bob Employee",
        email="bob@tenant-a.com",
        department="Engineering",
        role_id="role-employee",
        password_hash=pwd_hash,
        tenant_id="tenant-a",
        doj="2024-01-01",  # 2.5 years of service
        location="Dubai Office"
    )
    # Tenant A employee (service between 6 and 12 months)
    emp_a2 = DBUser(
        id="user-emp-a2",
        emp_id="EMP-A3",
        name="Charlie Mid",
        email="charlie@tenant-a.com",
        department="Engineering",
        role_id="role-employee",
        password_hash=pwd_hash,
        tenant_id="tenant-a",
        doj="2025-10-01",  # ~8 months as of June 2026
        location="Dubai Office"
    )
    # Tenant A employee (service < 6 months)
    emp_a3 = DBUser(
        id="user-emp-a3",
        emp_id="EMP-A4",
        name="Dave New",
        email="dave@tenant-a.com",
        department="Engineering",
        role_id="role-employee",
        password_hash=pwd_hash,
        tenant_id="tenant-a",
        doj="2026-03-01",  # ~3 months as of June 2026
        location="Dubai Office"
    )
    # Tenant B admin
    admin_b = DBUser(
        id="user-admin-b",
        emp_id="EMP-B1",
        name="Zara Admin",
        email="zara@tenant-b.com",
        department="HR",
        role_id="role-superadmin",
        password_hash=pwd_hash,
        tenant_id="tenant-b",
        doj="2024-01-01",
        location="Dubai Office"
    )
    db.add(admin_a)
    db.add(emp_a1)
    db.add(emp_a2)
    db.add(emp_a3)
    db.add(admin_b)
    db.commit()

    # Create Leave Types in UAE region database session
    annual_leave = DBLeaveType(
        id="lt-annual",
        name="Annual Leave",
        annual_entitlement_days=30,
        is_paid=True,
        region="me-central-1"
    )
    sick_leave = DBLeaveType(
        id="lt-sick",
        name="Sick Leave",
        annual_entitlement_days=90,
        is_paid=True,
        region="me-central-1"
    )
    db.add(annual_leave)
    db.add(sick_leave)
    db.commit()

    # Create Public Holidays
    national_day = DBPublicHoliday(
        id="h-national",
        region="me-central-1",
        emirate=None,
        date=date(2026, 12, 2),
        name="UAE National Day"
    )
    dubai_holiday = DBPublicHoliday(
        id="h-dubai",
        region="me-central-1",
        emirate="Dubai",
        date=date(2026, 5, 1),
        name="Dubai Special Holiday"
    )
    db.add(national_day)
    db.add(dubai_holiday)
    db.commit()

    db.close()
    yield

    db = SessionLocal()
    db.query(DBLeaveRequest).delete()
    db.query(DBLeaveBalance).delete()
    db.query(DBLeaveType).delete()
    db.query(DBPublicHoliday).delete()
    db.query(DBAuditLog).delete()
    db.query(DBRewardClaim).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()
    db.close()


# ==========================================
# 1. Unit Tests for leave_engine.py
# ==========================================

def test_annual_leave_accrual_rules():
    # Under 6 months service: 0 days
    assert calculate_annual_leave_accrual(date(2026, 1, 1), date(2026, 4, 1)) == 0.0
    assert calculate_annual_leave_accrual(date(2026, 1, 1), date(2026, 6, 29)) == 0.0
    
    # 6 to 12 months service: 2 calendar days per completed month
    assert calculate_annual_leave_accrual(date(2025, 10, 1), date(2026, 6, 15)) == 16.0  # 8 completed months
    
    # Over 12 months service: 2.5 days per completed month (30 days/year)
    assert calculate_annual_leave_accrual(date(2024, 1, 1), date(2025, 7, 15)) == 45.0  # 18 completed months


def test_sick_leave_pay_tiers():
    # First 15 days -> Full pay
    tiers1 = calculate_sick_leave_pay_tiers(used_sick_days_this_year=0.0, requested_days=10.0)
    assert tiers1["full_pay"] == 10.0
    assert tiers1["half_pay"] == 0.0
    assert tiers1["no_pay"] == 0.0
    assert tiers1["rejected"] == 0.0

    # Spanning across first boundary (full -> half pay)
    tiers2 = calculate_sick_leave_pay_tiers(used_sick_days_this_year=12.0, requested_days=8.0)
    assert tiers2["full_pay"] == 3.0  # 12 to 15
    assert tiers2["half_pay"] == 5.0  # 15 to 20
    assert tiers2["no_pay"] == 0.0
    assert tiers2["rejected"] == 0.0

    # Spanning across second boundary (half -> no pay)
    tiers3 = calculate_sick_leave_pay_tiers(used_sick_days_this_year=42.0, requested_days=6.0)
    assert tiers3["full_pay"] == 0.0
    assert tiers3["half_pay"] == 3.0  # 42 to 45
    assert tiers3["no_pay"] == 3.0   # 45 to 48
    assert tiers3["rejected"] == 0.0

    # Exceeding the 90 days limit
    tiers4 = calculate_sick_leave_pay_tiers(used_sick_days_this_year=88.0, requested_days=5.0)
    assert tiers4["no_pay"] == 2.0  # 88 to 90
    assert tiers4["rejected"] == 3.0  # >90


def test_public_holiday_collision_check():
    db = SessionLocal()
    try:
        # Overlapping ranges
        # Dubai Special Holiday is 2026-05-01
        collisions = check_public_holiday_collision(
            start_date=date(2026, 4, 30),
            end_date=date(2026, 5, 2),
            region="me-central-1",
            emirate="Dubai",
            db=db
        )
        assert len(collisions) == 1
        assert collisions[0]["name"] == "Dubai Special Holiday"

        # Not overlapping
        collisions_none = check_public_holiday_collision(
            start_date=date(2026, 5, 3),
            end_date=date(2026, 5, 10),
            region="me-central-1",
            emirate="Dubai",
            db=db
        )
        assert len(collisions_none) == 0
    finally:
        db.close()


# ==========================================
# 2. Integration Tests for Endpoints
# ==========================================

def get_auth_headers(email, password="password123"):
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    token = resp.json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_leave_balances_endpoint():
    headers = get_auth_headers("bob@tenant-a.com")

    # Get Bob's leave balance (doj = 2024-01-01, current_date = today)
    # Completed months: difference between 2024-01-01 and today (2026-06-16) is 29 months.
    # Accrual = 29 * 2.5 = 72.5 days
    resp = client.get("/api/v1/leave/balance/user-emp-a1", headers=headers)
    assert resp.status_code == 200
    balances = resp.json()["balances"]
    
    annual_bal = next(b for b in balances if b["leaveTypeName"] == "Annual Leave")
    assert annual_bal["accruedDays"] == 72.5
    assert annual_bal["usedDays"] == 0.0
    assert annual_bal["remainingDays"] == 72.5


def test_leave_request_creation_and_holiday_collision():
    headers = get_auth_headers("bob@tenant-a.com")

    # Request leave overlapping Dubai Special Holiday (2026-05-01)
    # Start: 2026-04-30, End: 2026-05-02
    payload = {
        "leaveTypeId": "lt-annual",
        "startDate": "2026-04-30",
        "endDate": "2026-05-02"
    }
    
    resp = client.post("/api/v1/leave/request", json=payload, headers=headers)
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "pending"
    
    # Verify holiday collision is flagged in response
    assert len(data["holidaysCollision"]) == 1
    assert data["holidaysCollision"][0]["name"] == "Dubai Special Holiday"


def test_leave_request_insufficient_annual_balance():
    # Charlie Mid has doj 2025-10-01. As of June 16, 2026: 8 completed months.
    # Accrual = 8 * 2 = 16 days.
    # Requesting 20 days should fail.
    headers = get_auth_headers("charlie@tenant-a.com")
    
    payload = {
        "leaveTypeId": "lt-annual",
        "startDate": "2026-07-01",
        "endDate": "2026-07-20"  # 20 days
    }
    
    resp = client.post("/api/v1/leave/request", json=payload, headers=headers)
    assert resp.status_code == 400
    assert "Insufficient annual leave balance" in resp.json()["detail"]


def test_leave_request_sick_limit():
    headers = get_auth_headers("bob@tenant-a.com")
    
    # Requesting 95 sick days (exceeds 90 days limit)
    payload = {
        "leaveTypeId": "lt-sick",
        "startDate": "2026-07-01",
        "endDate": "2026-10-03"  # 95 days
    }
    
    resp = client.post("/api/v1/leave/request", json=payload, headers=headers)
    assert resp.status_code == 400
    assert "exceeds the statutory 90 days limit" in resp.json()["detail"]


def test_tenant_isolation_leave_balance():
    # Zara (Tenant B admin) logs in and tries to retrieve Bob's (Tenant A employee) balance
    zara_headers = get_auth_headers("zara@tenant-b.com")
    
    resp = client.get("/api/v1/leave/balance/user-emp-a1", headers=zara_headers)
    assert resp.status_code == 404  # Tenant isolation should hide Tenant A users


def test_non_admin_approval_rejection():
    # Bob (regular employee) tries to approve Charlie's request
    # First, Charlie creates a request
    charlie_headers = get_auth_headers("charlie@tenant-a.com")
    req_resp = client.post("/api/v1/leave/request", json={
        "leaveTypeId": "lt-annual",
        "startDate": "2026-06-01",
        "endDate": "2026-06-05"
    }, headers=charlie_headers)
    assert req_resp.status_code == 201
    req_id = req_resp.json()["id"]

    bob_headers = get_auth_headers("bob@tenant-a.com")
    approve_resp = client.post(f"/api/v1/leave/{req_id}/approve", json={"status": "approved"}, headers=bob_headers)
    assert approve_resp.status_code == 403
    assert "Requires ALL permission" in approve_resp.json()["detail"] or "Forbidden" in approve_resp.json()["detail"]


def test_leave_approval_and_balance_update():
    charlie_headers = get_auth_headers("charlie@tenant-a.com")
    req_resp = client.post("/api/v1/leave/request", json={
        "leaveTypeId": "lt-annual",
        "startDate": "2026-06-01",
        "endDate": "2026-06-05"  # 5 days
    }, headers=charlie_headers)
    req_id = req_resp.json()["id"]

    # Alice (Tenant A admin) approves the request
    alice_headers = get_auth_headers("alice@tenant-a.com")
    approve_resp = client.post(f"/api/v1/leave/{req_id}/approve", json={"status": "approved"}, headers=alice_headers)
    assert approve_resp.status_code == 200
    assert approve_resp.json()["status"] == "approved"

    # Verify balance was updated
    bal_resp = client.get("/api/v1/leave/balance/user-emp-a2", headers=alice_headers)
    balances = bal_resp.json()["balances"]
    annual_bal = next(b for b in balances if b["leaveTypeName"] == "Annual Leave")
    assert annual_bal["usedDays"] == 5.0
    assert annual_bal["remainingDays"] == annual_bal["accruedDays"] - 5.0


def test_leave_self_approval_prevention():
    # Set ALLOW_SELF_APPROVAL to "false" (default)
    os.environ["ALLOW_SELF_APPROVAL"] = "false"
    
    # Alice (admin) requests leave for herself
    alice_headers = get_auth_headers("alice@tenant-a.com")
    req_resp = client.post("/api/v1/leave/request", json={
        "leaveTypeId": "lt-annual",
        "startDate": "2026-06-01",
        "endDate": "2026-06-05"
    }, headers=alice_headers)
    req_id = req_resp.json()["id"]

    # Alice tries to approve her own request -> Forbidden
    approve_resp = client.post(f"/api/v1/leave/{req_id}/approve", json={"status": "approved"}, headers=alice_headers)
    assert approve_resp.status_code == 403
    assert "Self-approval is not allowed" in approve_resp.json()["detail"]

    # Set ALLOW_SELF_APPROVAL to "true"
    os.environ["ALLOW_SELF_APPROVAL"] = "true"
    approve_resp_allow = client.post(f"/api/v1/leave/{req_id}/approve", json={"status": "approved"}, headers=alice_headers)
    assert approve_resp_allow.status_code == 200
    assert approve_resp_allow.json()["status"] == "approved"
    
    # Restore default
    os.environ["ALLOW_SELF_APPROVAL"] = "false"


def test_reward_claim_self_approval_prevention():
    # Set ALLOW_SELF_APPROVAL to "false" (default)
    os.environ["ALLOW_SELF_APPROVAL"] = "false"

    # Alice (admin) creates a reward claim for herself
    alice_headers = get_auth_headers("alice@tenant-a.com")
    claim_resp = client.post("/api/rewards/claims", json={
        "code": "ALICE-GIFT-100",
        "name": "Alice Reward Claim",
        "points": 100
    }, headers=alice_headers)
    assert claim_resp.status_code == 201

    # Alice tries to approve her own claim -> Forbidden
    approve_resp = client.post("/api/rewards/claims/ALICE-GIFT-100/approve", headers=alice_headers)
    assert approve_resp.status_code == 403
    assert "Self-approval is not allowed" in approve_resp.json()["detail"]

    # Set ALLOW_SELF_APPROVAL to "true"
    os.environ["ALLOW_SELF_APPROVAL"] = "true"
    approve_resp_allow = client.post("/api/rewards/claims/ALICE-GIFT-100/approve", headers=alice_headers)
    assert approve_resp_allow.status_code == 200
    assert approve_resp_allow.json()["status"] == "DELIVERED"

    # Restore default
    os.environ["ALLOW_SELF_APPROVAL"] = "false"


def test_worm_audit_chain_with_leaves():
    # Verify that creating and approving leave requests maintains WORM chain integrity
    alice_headers = get_auth_headers("alice@tenant-a.com")
    bob_headers = get_auth_headers("bob@tenant-a.com")

    # Bob requests leave
    req_resp = client.post("/api/v1/leave/request", json={
        "leaveTypeId": "lt-annual",
        "startDate": "2026-06-01",
        "endDate": "2026-06-03"
    }, headers=bob_headers)
    req_id = req_resp.json()["id"]

    # Alice approves
    client.post(f"/api/v1/leave/{req_id}/approve", json={"status": "approved"}, headers=alice_headers)

    # Verify WORM chain integrity
    db = SessionLocal()
    try:
        is_valid, broken_id = verify_audit_chain(db)
        assert is_valid is True
        assert broken_id is None

        # Verify that CREATE_LEAVE_REQUEST and APPROVE_LEAVE_REQUEST exist in DBAuditLog
        logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == "tenant-a").all()
        actions = [log.action for log in logs]
        assert "CREATE_LEAVE_REQUEST" in actions
        assert "APPROVE_LEAVE_REQUEST" in actions
    finally:
        db.close()


def test_leave_calendar_endpoint():
    bob_headers = get_auth_headers("bob@tenant-a.com")
    alice_headers = get_auth_headers("alice@tenant-a.com")

    # Bob requests leave
    client.post("/api/v1/leave/request", json={
        "leaveTypeId": "lt-annual",
        "startDate": "2026-06-01",
        "endDate": "2026-06-03"
    }, headers=bob_headers)

    # Alice views the calendar
    cal_resp = client.get("/api/v1/leave/calendar", headers=alice_headers)
    assert cal_resp.status_code == 200
    cal_data = cal_resp.json()
    assert len(cal_data) >= 1
    assert cal_data[0]["userName"] == "Bob Employee"
    assert cal_data[0]["leaveTypeName"] == "Annual Leave"
