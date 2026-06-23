import os
# Ensure JWT_SECRET is set in environment before importing main app
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"

import pytest
import bcrypt
import json
import jwt
from datetime import date, datetime, timedelta
from fastapi.testclient import TestClient
from wps_backend.database import (
    SessionLocal, Base, engine, REGIONAL_SESSIONS, GlobalSessionLocal,
    DBGlobalUserMapping, DBGlobalTenantMapping
)
from wps_backend.models import (
    DBTenant, DBUser, DBRole, DBEmployee, DBLeaveType, DBLeaveBalance, DBLeaveRequest
)
from wps_backend.visa_tracker_models import (
    DBEmployeeDocument, DocumentType, DocumentStatus, RenewalState
)
from wps_backend.main import app

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    db = SessionLocal()
    # Clean tables to ensure clean test environment
    db.query(DBLeaveRequest).delete()
    db.query(DBLeaveBalance).delete()
    db.query(DBLeaveType).delete()
    db.query(DBEmployeeDocument).delete()
    db.query(DBEmployee).delete()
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

    # Create Tenant A (in default region me-central-1)
    tenant_a = DBTenant(id="tenant-a", name="Tenant A", api_key="key-a")
    db.add(tenant_a)
    db.commit()

    # Create Users
    pwd_hash = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode("utf-8")
    
    # Tenant A employee (emp_a1)
    emp_a1 = DBUser(
        id="user-emp-a1",
        emp_id="employee-a1-id",
        name="Bob Employee",
        email="bob@tenant-a.com",
        department="Engineering",
        role_id="role-employee",
        password_hash=pwd_hash,
        tenant_id="tenant-a",
        doj="2024-01-01",
        location="Dubai Office",
        phone="971501234567",
        address="Dubai Marina, Tower A",
        emergency_contact="Alice Wife"
    )
    # Tenant A employee (emp_a2)
    emp_a2 = DBUser(
        id="user-emp-a2",
        emp_id="employee-a2-id",
        name="Charlie Mid",
        email="charlie@tenant-a.com",
        department="Engineering",
        role_id="role-employee",
        password_hash=pwd_hash,
        tenant_id="tenant-a",
        doj="2025-10-01",
        location="Dubai Office"
    )
    db.add(emp_a1)
    db.add(emp_a2)
    db.commit()

    # Create corresponding DBEmployee records
    employee_bob = DBEmployee(state=None, 
        id="employee-a1-id",
        mohre_labour_card_number="11111111111111",
        full_name_en="Bob Employee",
        full_name_ar="بوب",
        bank_code="ENBD",
        iban="AE111111111111111111111",
        basic_salary_aed=10000.0,
        housing_allowance_aed=5000.0,
        visa_expiry=date(2028, 12, 31),
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        employment_status="ACTIVE",
        nationality="India",
        job_title_en="Developer",
        job_title_ar="مطور",
        department="Engineering",
        hire_date=date(2024, 1, 1)
    )
    employee_charlie = DBEmployee(state=None, 
        id="employee-a2-id",
        mohre_labour_card_number="22222222222222",
        full_name_en="Charlie Mid",
        full_name_ar="تشارلي",
        bank_code="ENBD",
        iban="AE222222222222222222222",
        basic_salary_aed=12000.0,
        housing_allowance_aed=6000.0,
        visa_expiry=date(2028, 12, 31),
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        employment_status="ACTIVE",
        nationality="UK",
        job_title_en="QA Engineer",
        job_title_ar="مهندس جودة",
        department="Engineering",
        hire_date=date(2025, 10, 1)
    )
    db.add(employee_bob)
    db.add(employee_charlie)
    db.commit()

    # Create Documents for Bob
    bob_doc = DBEmployeeDocument(
        id="doc-bob-passport",
        employee_id="employee-a1-id",
        document_type=DocumentType.PASSPORT,
        document_number="P1234567",
        issue_date=date(2020, 1, 1),
        expiry_date=date(2030, 1, 1),
        issuing_authority="Gov of India",
        issuing_emirate="Dubai",
        status=DocumentStatus.VALID,
        file_path=os.path.join("./secure_vault", "doc-bob-passport.enc"),
        file_mime_type="application/pdf",
        gdrfa_verified=False,
        renewal_state=RenewalState.NOT_STARTED,
        notes="Bob's passport",
        created_by="system_admin"
    )
    # Write mock encrypted file to disk for download tests
    os.makedirs("./secure_vault", exist_ok=True)
    from wps_backend.document_vault import encrypt_file_data
    with open(bob_doc.file_path, "wb") as f:
        f.write(encrypt_file_data(b"BOB PASSPORT DATA"))

    db.add(bob_doc)
    db.commit()

    # Seed Leave Type for UAE
    annual_leave = DBLeaveType(
        id="lt-annual-uae",
        name="Annual Leave",
        annual_entitlement_days=30,
        is_paid=True,
        region="me-central-1"
    )
    db.add(annual_leave)
    db.commit()

    db.close()
    yield

    db = SessionLocal()
    db.query(DBLeaveRequest).delete()
    db.query(DBLeaveBalance).delete()
    db.query(DBLeaveType).delete()
    db.query(DBEmployeeDocument).delete()
    db.query(DBEmployee).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()
    db.close()


def get_auth_headers(email, password="password123"):
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    token = resp.json()["token"]
    return {"Authorization": f"Bearer {token}"}


# ==========================================
# 1. Self-Access Verification
# ==========================================

def test_self_access_profile_success():
    headers = get_auth_headers("bob@tenant-a.com")
    
    # Fetch own profile (without path parameter)
    resp = client.get("/api/v1/self-service/profile", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == "user-emp-a1"
    assert data["email"] == "bob@tenant-a.com"
    assert data["phone"] == "971501234567"
    assert data["address"] == "Dubai Marina, Tower A"
    assert data["emergencyContact"] == "Alice Wife"

    # Fetch own profile (with own userId path parameter)
    resp_with_id = client.get("/api/v1/self-service/profile/user-emp-a1", headers=headers)
    assert resp_with_id.status_code == 200
    assert resp_with_id.json()["id"] == "user-emp-a1"


def test_self_access_documents_success():
    headers = get_auth_headers("bob@tenant-a.com")

    resp = client.get("/api/v1/self-service/documents", headers=headers)
    assert resp.status_code == 200
    docs = resp.json()
    assert len(docs) == 1
    assert docs[0]["id"] == "doc-bob-passport"
    assert docs[0]["employeeId"] == "employee-a1-id"


def test_self_download_document_success():
    headers = get_auth_headers("bob@tenant-a.com")

    resp = client.get("/api/v1/self-service/documents/doc-bob-passport/download", headers=headers)
    assert resp.status_code == 200
    assert resp.content == b"BOB PASSPORT DATA"


def test_self_leave_request_success():
    headers = get_auth_headers("bob@tenant-a.com")

    # Set allowance override to true
    os.environ["ALLOW_SELF_APPROVAL"] = "true"

    payload = {
        "leaveTypeId": "lt-annual-uae",
        "startDate": "2026-07-01",
        "endDate": "2026-07-05",
        "userId": "user-emp-a1"
    }
    resp = client.post("/api/v1/self-service/leave-request", json=payload, headers=headers)
    assert resp.status_code == 201
    assert resp.json()["status"] == "pending"


def test_payslips_stubbed_prerequisite():
    headers = get_auth_headers("bob@tenant-a.com")

    resp = client.get("/api/v1/self-service/payslips", headers=headers)
    assert resp.status_code == 200
    assert resp.json() == {"payslips": []}


# ==========================================
# 2. Cross-Access Protection (403 Enforcement)
# ==========================================

def test_cross_profile_access_blocked():
    # Bob tries to access Charlie's profile
    bob_headers = get_auth_headers("bob@tenant-a.com")
    
    resp = client.get("/api/v1/self-service/profile/user-emp-a2", headers=bob_headers)
    assert resp.status_code == 403
    assert "Cannot access another employee's profile" in resp.json()["detail"]


def test_cross_profile_update_blocked():
    # Bob tries to update Charlie's profile
    bob_headers = get_auth_headers("bob@tenant-a.com")
    
    payload = {"phone": "999999"}
    resp = client.patch("/api/v1/self-service/profile/user-emp-a2", json=payload, headers=bob_headers)
    assert resp.status_code == 403
    assert "Cannot update another employee's profile" in resp.json()["detail"]


def test_cross_document_download_blocked():
    # Charlie tries to download Bob's passport document
    charlie_headers = get_auth_headers("charlie@tenant-a.com")

    resp = client.get("/api/v1/self-service/documents/doc-bob-passport/download", headers=charlie_headers)
    assert resp.status_code == 403
    assert "Cannot access another employee's documents" in resp.json()["detail"]


def test_cross_leave_request_blocked():
    # Bob tries to submit a leave request specifying Charlie's userId
    bob_headers = get_auth_headers("bob@tenant-a.com")

    payload = {
        "leaveTypeId": "lt-annual-uae",
        "startDate": "2026-07-01",
        "endDate": "2026-07-05",
        "userId": "user-emp-a2"
    }
    resp = client.post("/api/v1/self-service/leave-request", json=payload, headers=bob_headers)
    assert resp.status_code == 403
    assert "Cannot create leave request for another employee" in resp.json()["detail"]


# ==========================================
# 3. Restricted Fields Update Rejection
# ==========================================

def test_restricted_profile_update_fields():
    headers = get_auth_headers("bob@tenant-a.com")

    # 1. Update sensitive field: ctc (different value -> reject with 400)
    resp_ctc = client.patch("/api/v1/self-service/profile", json={"ctc": 999999}, headers=headers)
    assert resp_ctc.status_code == 400
    assert "Sensitive fields (ctc) cannot be modified" in resp_ctc.json()["detail"]

    # 2. Update sensitive field: ctc (unchanged value -> success, no-op)
    resp_ctc_noop = client.patch("/api/v1/self-service/profile", json={"ctc": 0}, headers=headers)
    assert resp_ctc_noop.status_code == 200

    # 3. Update sensitive field: role (different value -> reject with 400)
    resp_role = client.patch("/api/v1/self-service/profile", json={"role": "superadmin"}, headers=headers)
    assert resp_role.status_code == 400
    assert "Sensitive fields (role) cannot be modified" in resp_role.json()["detail"]

    # 4. Update sensitive field: role (unchanged value -> success, no-op)
    resp_role_noop = client.patch("/api/v1/self-service/profile", json={"role": "employee"}, headers=headers)
    assert resp_role_noop.status_code == 200

    # 5. Update sensitive field: status (different value -> reject with 400)
    resp_status = client.patch("/api/v1/self-service/profile", json={"status": "Suspended"}, headers=headers)
    assert resp_status.status_code == 400
    assert "Sensitive fields (status) cannot be modified" in resp_status.json()["detail"]

    # 6. Valid update to phone/address
    resp_valid = client.patch("/api/v1/self-service/profile", json={"phone": "971500000000", "address": "Jumeirah"}, headers=headers)
    assert resp_valid.status_code == 200
    data = resp_valid.json()
    assert data["phone"] == "971500000000"
    assert data["address"] == "Jumeirah"


# ==========================================
# 4. Tenant Isolation & Multi-Region Routing
# ==========================================

def test_multi_region_tenant_isolation_routing():
    # Re-register global mapping details inside global db to test regional isolation
    global_db = GlobalSessionLocal()
    try:
        # Register Tenant B in region eu-west-1 (so they route to regional DB files)
        tenant_b_map = DBGlobalTenantMapping(api_key="key-b-eu", tenant_id="tenant-b", region="eu-west-1")
        user_b_map = DBGlobalUserMapping(email="emp@tenant-b.com", tenant_id="tenant-b", region="eu-west-1")
        global_db.add(tenant_b_map)
        global_db.add(user_b_map)
        global_db.commit()
    finally:
        global_db.close()

    # Re-populate Tenant B details in eu-west-1 database engine session directly
    eu_db = REGIONAL_SESSIONS["eu-west-1"]()
    try:
        # Recreate EU Tenant B tables, roles, and user
        eu_tenant = DBTenant(id="tenant-b", name="Tenant B", api_key="key-b-eu")
        eu_role = DBRole(id="role-employee", name="employee", permissions=json.dumps([]))
        pwd_hash = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode("utf-8")
        eu_emp = DBUser(
            id="user-emp-b1",
            emp_id="employee-b1-id",
            name="Zoe Tenant B",
            email="emp@tenant-b.com",
            department="Operations",
            role_id="role-employee",
            password_hash=pwd_hash,
            tenant_id="tenant-b",
            doj="2024-01-01",
            location="Berlin Office"
        )
        eu_db.add(eu_tenant)
        eu_db.add(eu_role)
        eu_db.add(eu_emp)
        eu_db.commit()
    finally:
        eu_db.close()

    # 1. Log in Zoe from Tenant B (eu-west-1)
    b_headers = get_auth_headers("emp@tenant-b.com")

    # Verify profile endpoint dynamically resolves Zoe in the correct regional DB (eu-west-1)
    resp = client.get("/api/v1/self-service/profile", headers=b_headers)
    assert resp.status_code == 200
    assert resp.json()["id"] == "user-emp-b1"
    assert resp.json()["location"] == "Berlin Office"

    # 2. Auth Bypass check: Bob (Tenant A in me-central-1) attempts to query Zoe's EU profile directly
    bob_headers = get_auth_headers("bob@tenant-a.com")
    resp_cross = client.get("/api/v1/self-service/profile/user-emp-b1", headers=bob_headers)
    assert resp_cross.status_code == 403  # Forbidden
