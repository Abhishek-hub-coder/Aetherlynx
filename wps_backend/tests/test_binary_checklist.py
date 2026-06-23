import os
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"
os.environ["ALLOW_SELF_APPROVAL"] = "true"


import pytest
from fastapi.testclient import TestClient
import jwt
import bcrypt
import json
from decimal import Decimal
from wps_backend.database import SessionLocal
from wps_backend.models import (
    DBTenant, DBUser, DBRole, DBEmployee, DBWPSPayrollRun, 
    DBInsuranceTask, DBVATTransaction, DBRewardClaim, DBAuditLog
)
from wps_backend.main import app

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    db = SessionLocal()
    # Clear tables
    db.query(DBWPSPayrollRun).delete()
    db.query(DBEmployee).delete()
    db.query(DBInsuranceTask).delete()
    db.query(DBVATTransaction).delete()
    db.query(DBRewardClaim).delete()
    db.query(DBAuditLog).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()

    # Create Roles
    superadmin_role = DBRole(id="role-superadmin", name="superadmin", permissions=json.dumps(["ALL"]))
    db.add(superadmin_role)

    # Create Tenant
    tide_tenant = DBTenant(id="tenant-tide", name="Tide Bank", api_key="tide-key")
    db.add(tide_tenant)
    db.commit()

    # Create Admin User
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

    # Clean up
    db = SessionLocal()
    db.query(DBWPSPayrollRun).delete()
    db.query(DBEmployee).delete()
    db.query(DBInsuranceTask).delete()
    db.query(DBVATTransaction).delete()
    db.query(DBRewardClaim).delete()
    db.query(DBAuditLog).delete()
    db.query(DBUser).delete()
    db.query(DBTenant).delete()
    db.query(DBRole).delete()
    db.commit()
    db.close()


def test_binary_checklist_flows_end_to_end():
    # 1. Authenticate and get token
    login_resp = client.post("/api/auth/login", json={"email": "alex@tide.com", "password": "pwd123"})
    assert login_resp.status_code == 200
    token = login_resp.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    # ═════════════════════════════════════════════════════════════════
    # STAGE 1: Onboarding
    # ═════════════════════════════════════════════════════════════════
    # 1.a. Onboard in HRMS (DBUser)
    hrms_payload = {
        "name": "Saeed Al-Mansoori",
        "email": "saeed@tide.com",
        "department": "Engineering",
        "role": "employee",
        "ctc": 120000,
        "location": "Dubai Branch"
    }
    onboard_hrms_resp = client.post("/api/hrms/onboard", json=hrms_payload, headers=headers)
    assert onboard_hrms_resp.status_code == 201
    user_id = onboard_hrms_resp.json()["id"]

    # 1.b. Onboard in Compliance (DBEmployee + Insurance Task)
    compliance_payload = {
        "mohre_labour_card_number": "7891011121314",
        "full_name_en": "Saeed Al-Mansoori",
        "full_name_ar": "سعيد المنصوري",
        "bank_code": "ADCB",
        "iban": "AE120230000000123456789",
        "basic_salary_aed": 8000,
        "housing_allowance_aed": 2000,
        "visa_expiry": "2028-06-15",
        "labour_card_expiry": "2028-06-15",
        "emirates_id_expiry": "2028-06-15",
        "employment_status": "ACTIVE",
        "nationality": "UAE",
        "job_title_en": "Senior Engineer",
        "job_title_ar": "مهندس أول",
        "department": "Engineering",
        "hire_date": "2026-06-01"
    }
    onboard_comp_resp = client.post("/api/v1/wps/employee/create", json=compliance_payload)
    assert onboard_comp_resp.status_code == 201
    employee_id = onboard_comp_resp.json()["id"]

    # Verify Stage 1 database state
    db = SessionLocal()
    # Check DBUser exists
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    assert user is not None
    assert user.name == "Saeed Al-Mansoori"

    # Check DBEmployee exists
    employee = db.query(DBEmployee).filter(DBEmployee.id == employee_id).first()
    assert employee is not None
    assert employee.full_name_en == "Saeed Al-Mansoori"
    assert employee.mohre_labour_card_number == "7891011121314"

    # Check DBInsuranceTask exists
    insurance_task = db.query(DBInsuranceTask).filter(DBInsuranceTask.employee_id == employee_id).first()
    assert insurance_task is not None
    assert insurance_task.task_name == "Insurance Required"
    assert insurance_task.status == "PENDING"
    db.close()
    print("✓ Stage 1 (Onboarding) Verified Successfully.")

    # ═════════════════════════════════════════════════════════════════
    # STAGE 2: Payroll (WPS Run + SIF Generation)
    # ═════════════════════════════════════════════════════════════════
    # 2.a. Create Payroll Run
    payroll_payload = {
        "run_month": "2026-06",
        "employees": [employee_id],
        "payment_date": "2026-06-25"
    }
    run_resp = client.post("/api/v1/wps/payroll-run/create", json=payroll_payload)
    assert run_resp.status_code == 200
    run_id = run_resp.json()["run_id"]

    # 2.b. Validate Payroll Run
    val_resp = client.post(f"/api/v1/wps/payroll-run/{run_id}/validate")
    assert val_resp.status_code == 200
    assert val_resp.json()["is_submittable"] is True

    # 2.c. Submit Payroll Run
    sub_resp = client.post(f"/api/v1/wps/payroll-run/{run_id}/submit/ADCB")
    assert sub_resp.status_code == 200
    assert sub_resp.json()["submission_status"] == "CONFIRMED"

    # 2.d. Generate SIF file
    sif_resp = client.post(f"/api/v1/wps/payroll-run/{run_id}/generate-sif")
    assert sif_resp.status_code == 200
    sif_content = sif_resp.json()["sif_content"]
    assert "AETHERLYNX" in sif_content
    assert "7891011121314" in sif_content
    print("✓ Stage 2 (Payroll) Verified Successfully.")

    # ═════════════════════════════════════════════════════════════════
    # STAGE 3: Invoicing (VAT Transaction + PDF FTA Invoice)
    # ═════════════════════════════════════════════════════════════════
    # 3.a. Create VAT Transaction (B2B Bilingual invoice)
    vat_payload = {
        "transaction_type": "secondment",
        "direction": "OUTPUT",
        "description": "Secondment resource dispatch for ADCB Integration Project",
        "supplier_trn": "100-123456789-12345-12345",
        "customer_trn": "100-987654321-00000-99999",
        "amount_aed": 10000,
        "supply_date": "2026-06-16"
    }
    vat_resp = client.post("/api/v1/vat/transaction", json=vat_payload)
    assert vat_resp.status_code == 201
    vat_data = vat_resp.json()
    assert vat_data["vat_amount_aed"] == 500.0  # 5%
    assert vat_data["total_aed"] == 10500.0
    vat_id = vat_data["id"]

    # 3.b. Download FTA Invoice PDF
    invoice_resp = client.get(f"/api/v1/vat/transaction/{vat_id}/invoice")
    assert invoice_resp.status_code == 200
    assert invoice_resp.headers["content-type"] == "application/pdf"
    assert len(invoice_resp.content) > 0
    print("✓ Stage 3 (Invoicing) Verified Successfully.")

    # ═════════════════════════════════════════════════════════════════
    # STAGE 4: Redemption (Rewards claim + WORM hash Audit Log)
    # ═════════════════════════════════════════════════════════════════
    # 4.a. Submit Reward Claim
    claim_payload = {
        "code": "RWD-E2E-CHECKLIST",
        "name": "B2B Celebration Voucher",
        "category": "Gift",
        "points": 100
    }
    claim_resp = client.post("/api/rewards/claims", json=claim_payload, headers=headers)
    assert claim_resp.status_code == 201

    # 4.b. Approve Reward Claim
    approve_resp = client.post("/api/rewards/claims/RWD-E2E-CHECKLIST/approve", headers=headers)
    assert approve_resp.status_code == 200

    # 4.c. Verify WORM hash Audit Log is written
    audit_resp = client.get("/api/audit/logs", headers=headers)
    assert audit_resp.status_code == 200
    logs = audit_resp.json()
    
    # Check that there is an audit log with APPROVED_REWARD_CLAIM and a valid SHA-256 hash
    approved_log = next((l for l in logs if l["action"] == "APPROVED_REWARD_CLAIM"), None)
    assert approved_log is not None
    assert approved_log["cryptographicHash"] is not None
    assert len(approved_log["cryptographicHash"]) == 64
    print("✓ Stage 4 (Redemption) Verified Successfully.")
