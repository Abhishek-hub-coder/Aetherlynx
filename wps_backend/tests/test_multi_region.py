import os
# Ensure JWT_SECRET is set in environment before importing main app
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"

import pytest
import jwt
import json
from fastapi.testclient import TestClient
from wps_backend.main import app
from wps_backend.database import (
    Base, REGIONAL_ENGINES, REGIONAL_SESSIONS, GlobalSessionLocal,
    DBGlobalUserMapping, DBGlobalTenantMapping
)
from wps_backend.models import DBTenant, DBUser, DBRole, DBEmployee, EmploymentStatus
from datetime import date

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_multi_db():
    # Recreate all regional DB schemas before and after each test function
    for r_engine in REGIONAL_ENGINES.values():
        Base.metadata.drop_all(bind=r_engine)
        Base.metadata.create_all(bind=r_engine)
    yield
    for r_engine in REGIONAL_ENGINES.values():
        Base.metadata.drop_all(bind=r_engine)
        Base.metadata.create_all(bind=r_engine)


def test_multi_region_register_login_routing():
    # 1. Register a tenant in eu-west-1
    reg_payload = {
        "tenantName": "EU Corp",
        "apiKey": "eu-key-123",
        "name": "Jean EU",
        "email": "jean@eu-corp.com",
        "password": "password123",
        "department": "Finance",
        "region": "eu-west-1"
    }
    
    resp = client.post("/api/auth/register", json=reg_payload)
    assert resp.status_code == 201
    
    # Verify mapping exists in global registry
    global_db = GlobalSessionLocal()
    try:
        user_map = global_db.query(DBGlobalUserMapping).filter(DBGlobalUserMapping.email == "jean@eu-corp.com").first()
        assert user_map is not None
        assert user_map.region == "eu-west-1"
        
        tenant_map = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.api_key == "eu-key-123").first()
        assert tenant_map is not None
        assert tenant_map.region == "eu-west-1"
    finally:
        global_db.close()

    # 2. Log in and verify regional claim is in the token
    login_payload = {
        "email": "jean@eu-corp.com",
        "password": "password123"
    }
    login_resp = client.post("/api/auth/login", json=login_payload)
    assert login_resp.status_code == 200
    data = login_resp.json()
    assert "token" in data
    
    token = data["token"]
    decoded = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=["HS256"])
    assert decoded["region"] == "eu-west-1"


def test_multi_region_data_isolation():
    # 1. Register tenant in default UAE region (me-central-1)
    uae_reg = {
        "tenantName": "UAE Corp",
        "apiKey": "uae-key-123",
        "name": "Ahmed UAE",
        "email": "ahmed@uae-corp.com",
        "password": "password123",
        "department": "HR",
        "region": "me-central-1"
    }
    client.post("/api/auth/register", json=uae_reg)
    
    # 2. Register tenant in EU region (eu-west-1)
    eu_reg = {
        "tenantName": "EU Corp",
        "apiKey": "eu-key-123",
        "name": "Jean EU",
        "email": "jean@eu-corp.com",
        "password": "password123",
        "department": "HR",
        "region": "eu-west-1"
    }
    client.post("/api/auth/register", json=eu_reg)

    # 3. Log in as UAE Admin and create an employee
    uae_login = client.post("/api/auth/login", json={"email": "ahmed@uae-corp.com", "password": "password123"}).json()
    uae_headers = {"Authorization": f"Bearer {uae_login['token']}"}

    # Onboard employee in UAE region (via compliance onboarding)
    emp_payload = {
        "mohre_labour_card_number": "12345678901234",
        "full_name_en": "Karthik UAE",
        "full_name_ar": "كارثيك",
        "bank_code": "ENBD",
        "iban": "AE123456789012345678901",
        "basic_salary_aed": 8000.0,
        "housing_allowance_aed": 2000.0,
        "visa_expiry": "2028-12-31",
        "labour_card_expiry": "2028-12-31",
        "emirates_id_expiry": "2028-12-31",
        "nationality": "India",
        "job_title_en": "Developer",
        "job_title_ar": "مطور",
        "department": "Engineering",
        "hire_date": "2025-01-01"
    }
    onboard_resp = client.post("/api/v1/wps/employee/create", json=emp_payload, headers=uae_headers)
    assert onboard_resp.status_code == 201

    # 4. Log in as EU Admin and retrieve compliance status. It should be empty (0 employees)
    eu_login = client.post("/api/auth/login", json={"email": "jean@eu-corp.com", "password": "password123"}).json()
    eu_headers = {"Authorization": f"Bearer {eu_login['token']}"}
    
    eu_comp_resp = client.get("/api/v1/wps/compliance-status", headers=eu_headers)
    assert eu_comp_resp.status_code == 200
    assert eu_comp_resp.json()["employees_at_risk"] == 0

    # 5. Retrieve UAE compliance status as UAE Admin. It should show 1 employee
    uae_comp_resp = client.get("/api/v1/wps/compliance-status", headers=uae_headers)
    assert uae_comp_resp.status_code == 200
    assert uae_comp_resp.json()["employees_at_risk"] == 1

    # 6. Verify directly at DB level: the employee should only exist in the 'me-central-1' DB file
    me_session = REGIONAL_SESSIONS["me-central-1"]()
    eu_session = REGIONAL_SESSIONS["eu-west-1"]()
    try:
        me_count = me_session.query(DBEmployee).count()
        eu_count = eu_session.query(DBEmployee).count()
        assert me_count == 1
        assert eu_count == 0
    finally:
        me_session.close()
        eu_session.close()


def test_jwt_region_claim_staleness_handling():
    # 1. Register tenant in AP-south-1 region
    ap_reg = {
        "tenantName": "AP Corp",
        "apiKey": "ap-key-123",
        "name": "Arjun AP",
        "email": "arjun@ap-corp.com",
        "password": "password123",
        "department": "HR",
        "region": "ap-south-1"
    }
    client.post("/api/auth/register", json=ap_reg)

    # 2. Login as AP Admin and retrieve JWT token (which carries region="ap-south-1" claim)
    login_resp = client.post("/api/auth/login", json={"email": "arjun@ap-corp.com", "password": "password123"})
    assert login_resp.status_code == 200
    token = login_resp.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Verify that the original decoded token contains the "ap-south-1" region claim
    decoded = jwt.decode(token, options={"verify_signature": False})
    assert decoded["region"] == "ap-south-1"

    # 3. Simulate a tenant migration by changing their mapping in the global registry DB to "eu-west-1"
    global_db = GlobalSessionLocal()
    try:
        user_map = global_db.query(DBGlobalUserMapping).filter(DBGlobalUserMapping.email == "arjun@ap-corp.com").first()
        user_map.region = "eu-west-1"
        tenant_map = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.api_key == "ap-key-123").first()
        tenant_map.region = "eu-west-1"
        global_db.commit()
    finally:
        global_db.close()

    # 4. Create an employee using the OLD JWT token (carrying stale ap-south-1 claim).
    # Since our back-end get_db checks the global registry dynamically, it should route this write to eu-west-1!
    emp_payload = {
        "mohre_labour_card_number": "99988877766655",
        "full_name_en": "Karthik migrated",
        "full_name_ar": "كارثيك",
        "bank_code": "ENBD",
        "iban": "AE123456789012345678901",
        "basic_salary_aed": 5000.0,
        "housing_allowance_aed": 1000.0,
        "visa_expiry": "2028-12-31",
        "labour_card_expiry": "2028-12-31",
        "emirates_id_expiry": "2028-12-31",
        "nationality": "India",
        "job_title_en": "Developer",
        "job_title_ar": "مطور",
        "department": "Engineering",
        "hire_date": "2025-01-01"
    }
    onboard_resp = client.post("/api/v1/wps/employee/create", json=emp_payload, headers=headers)
    assert onboard_resp.status_code == 201

    # 5. Verify directly at DB level: the employee must exist in the 'eu-west-1' regional DB, and NOT in 'ap-south-1'!
    ap_session = REGIONAL_SESSIONS["ap-south-1"]()
    eu_session = REGIONAL_SESSIONS["eu-west-1"]()
    try:
        ap_count = ap_session.query(DBEmployee).count()
        eu_count = eu_session.query(DBEmployee).count()
        assert ap_count == 0
        assert eu_count == 1
    finally:
        ap_session.close()
        eu_session.close()


def test_startup_backfill_migration():
    # 1. Clear global registry mapping database to simulate a clean/empty registry
    global_db = GlobalSessionLocal()
    try:
        global_db.query(DBGlobalUserMapping).delete()
        global_db.query(DBGlobalTenantMapping).delete()
        global_db.commit()
    finally:
        global_db.close()

    # 2. Add a tenant and user directly inside the default region's database (me-central-1)
    # representing pre-existing legacy data.
    me_db = REGIONAL_SESSIONS["me-central-1"]()
    import bcrypt
    pwd_hash = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode("utf-8")
    try:
        # Get or create role if missing
        superadmin_role = me_db.query(DBRole).filter(DBRole.name == "superadmin").first()
        if not superadmin_role:
            superadmin_role = DBRole(id="role-superadmin", name="superadmin", permissions=json.dumps(["ALL"]))
            me_db.add(superadmin_role)
            me_db.commit()
            
        legacy_tenant = DBTenant(id="tenant-legacy", name="Legacy Tenant", api_key="legacy-key-789")
        me_db.add(legacy_tenant)
        me_db.flush()
        
        legacy_user = DBUser(
            id="user-legacy",
            emp_id="EMP-999",
            name="Legacy Owner",
            email="owner@legacy.com",
            department="Executive",
            role_id=superadmin_role.id,
            password_hash=pwd_hash,
            tenant_id="tenant-legacy"
        )
        me_db.add(legacy_user)
        me_db.commit()
    finally:
        me_db.close()

    # 3. Trigger the startup hook manually to perform the backfill mapping operation
    from wps_backend.main import startup_populate
    startup_populate()

    # 4. Verify that the global registry has successfully backfilled mapping records for both
    # the legacy tenant and owner, defaulting their region to "me-central-1".
    global_db = GlobalSessionLocal()
    try:
        t_map = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.api_key == "legacy-key-789").first()
        assert t_map is not None
        assert t_map.tenant_id == "tenant-legacy"
        assert t_map.region == "me-central-1"

        u_map = global_db.query(DBGlobalUserMapping).filter(DBGlobalUserMapping.email == "owner@legacy.com").first()
        assert u_map is not None
        assert u_map.tenant_id == "tenant-legacy"
        assert u_map.region == "me-central-1"
    finally:
        global_db.close()
