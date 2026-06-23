import os
os.environ["JWT_SECRET"] = "test_aetherlynx_jwt_secret_key_2026_super_secure"

import pytest
import io
import json
from datetime import date, datetime, timedelta
from decimal import Decimal
from fastapi import HTTPException
from fastapi.testclient import TestClient

from wps_backend.main import app
from sqlalchemy import text
from wps_backend.database import (
    Base, REGIONAL_ENGINES, REGIONAL_SESSIONS, GlobalSessionLocal,
    DBGlobalUserMapping, DBGlobalTenantMapping
)
from wps_backend.models import (
    DBEmployee, DBTenant, DBUser, DBRole, DBTrackedDocument,
    DBWPSPayrollRun, DBWPSPayrollLine, EmploymentStatus, PayrollRunStatus
)
from wps_backend.visa_tracker_models import DocumentType, DocumentStatus
from wps_backend.expiry_engine import (
    check_expiring_documents, validate_document_type_for_region, VALID_DOCUMENTS_BY_REGION
)
from wps_backend.validators import validate_payroll_run

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_multi_db():
    # Recreate all schemas in regional engines before and after each test
    for r_engine in REGIONAL_ENGINES.values():
        Base.metadata.drop_all(bind=r_engine)
        Base.metadata.create_all(bind=r_engine)
    yield
    for r_engine in REGIONAL_ENGINES.values():
        Base.metadata.drop_all(bind=r_engine)
        Base.metadata.create_all(bind=r_engine)


def test_validate_document_type_for_region():
    # Valid UAE
    validate_document_type_for_region("visa", "me-central-1")
    validate_document_type_for_region("labor_card", "me-central-1")
    
    # Valid India
    validate_document_type_for_region("driving_license", "ap-south-1")
    validate_document_type_for_region("pan_card", "ap-south-1")
    
    # Invalid UAE
    with pytest.raises(HTTPException) as exc:
        validate_document_type_for_region("driving_license", "me-central-1")
    assert exc.value.status_code == 400
    
    # Invalid India
    with pytest.raises(HTTPException) as exc:
        validate_document_type_for_region("labor_card", "ap-south-1")
    assert exc.value.status_code == 400


def test_expiry_urgency_bucketing():
    db = REGIONAL_SESSIONS["me-central-1"]()
    today = date(2026, 6, 17)
    
    # Critical: <= 30 days
    doc_crit = DBTrackedDocument(
        id="doc-crit-1",
        user_id="emp-1",
        tenant_id="tenant-uae",
        region="me-central-1",
        document_type="visa",
        issue_date=today - timedelta(days=365),
        expiry_date=today + timedelta(days=10), # 10 days remaining
        status="valid"
    )
    # Warning: 31-90 days
    doc_warn = DBTrackedDocument(
        id="doc-warn-1",
        user_id="emp-2",
        tenant_id="tenant-uae",
        region="me-central-1",
        document_type="emirates_id",
        issue_date=today - timedelta(days=365),
        expiry_date=today + timedelta(days=45), # 45 days remaining
        status="valid"
    )
    # Safe: > 90 days (should not be returned)
    doc_safe = DBTrackedDocument(
        id="doc-safe-1",
        user_id="emp-3",
        tenant_id="tenant-uae",
        region="me-central-1",
        document_type="passport",
        issue_date=today - timedelta(days=365),
        expiry_date=today + timedelta(days=120),
        status="valid"
    )
    
    db.add_all([doc_crit, doc_warn, doc_safe])
    db.commit()
    
    try:
        results = check_expiring_documents(db, "tenant-uae", region="me-central-1", current_date=today)
        assert len(results) == 2
        
        # Verify Critical
        crit_res = [r for r in results if r[0].id == "doc-crit-1"][0]
        assert crit_res[1] == "critical"
        assert crit_res[2] == 10
        
        # Verify Warning
        warn_res = [r for r in results if r[0].id == "doc-warn-1"][0]
        assert warn_res[1] == "warning"
        assert warn_res[2] == 45
    finally:
        db.close()


def test_tenant_isolation():
    db = REGIONAL_SESSIONS["me-central-1"]()
    today = date(2026, 6, 17)
    
    # Doc for tenant A
    doc_a = DBTrackedDocument(
        id="doc-tenant-a",
        user_id="emp-1",
        tenant_id="tenant-a",
        region="me-central-1",
        document_type="visa",
        issue_date=today - timedelta(days=365),
        expiry_date=today + timedelta(days=15),
        status="valid"
    )
    # Doc for tenant B
    doc_b = DBTrackedDocument(
        id="doc-tenant-b",
        user_id="emp-2",
        tenant_id="tenant-b",
        region="me-central-1",
        document_type="visa",
        issue_date=today - timedelta(days=365),
        expiry_date=today + timedelta(days=15),
        status="valid"
    )
    db.add_all([doc_a, doc_b])
    db.commit()
    
    try:
        res_a = check_expiring_documents(db, "tenant-a", region="me-central-1", current_date=today)
        assert len(res_a) == 1
        assert res_a[0][0].tenant_id == "tenant-a"
        
        res_b = check_expiring_documents(db, "tenant-b", region="me-central-1", current_date=today)
        assert len(res_b) == 1
        assert res_b[0][0].tenant_id == "tenant-b"
        
        res_c = check_expiring_documents(db, "tenant-c", region="me-central-1", current_date=today)
        assert len(res_c) == 0
    finally:
        db.close()


def test_api_upload_region_validation():
    # 1. Register a UAE tenant
    uae_reg = {
        "tenantName": "UAE Corp",
        "apiKey": "uae-key-expiring",
        "name": "Ahmed UAE",
        "email": "ahmed@uae-expiring.com",
        "password": "password123",
        "department": "HR",
        "region": "me-central-1"
    }
    client.post("/api/auth/register", json=uae_reg)
    
    uae_login = client.post("/api/auth/login", json={"email": "ahmed@uae-expiring.com", "password": "password123"}).json()
    uae_headers = {"Authorization": f"Bearer {uae_login['token']}"}
    
    # 2. Register an India tenant
    in_reg = {
        "tenantName": "India Corp",
        "apiKey": "in-key-expiring",
        "name": "Raj IN",
        "email": "raj@in-expiring.com",
        "password": "password123",
        "department": "HR",
        "region": "ap-south-1"
    }
    client.post("/api/auth/register", json=in_reg)
    
    in_login = client.post("/api/auth/login", json={"email": "raj@in-expiring.com", "password": "password123"}).json()
    in_headers = {"Authorization": f"Bearer {in_login['token']}"}
    
    # Setup employees
    db_uae = REGIONAL_SESSIONS["me-central-1"]()
    emp_uae = DBEmployee(state=None, 
        id="emp-uae-id",
        full_name_en="Ahmed Employee",
        full_name_ar="أحمد",
        bank_code="ENBD",
        iban="AE123456789012345678901",
        basic_salary_aed=Decimal("5000.00"),
        housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028, 12, 31),
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        nationality="UAE",
        job_title_en="Staff",
        job_title_ar="موظف",
        department="HR",
        hire_date=date(2025, 1, 1)
    )
    db_uae.add(emp_uae)
    db_uae.commit()
    db_uae.close()
    
    db_in = REGIONAL_SESSIONS["ap-south-1"]()
    emp_in = DBEmployee(state=None, 
        id="emp-in-id",
        full_name_en="Raj Employee",
        full_name_ar="راج",
        bank_code="SBIN",
        iban="IN123456789012345678901",
        basic_salary_aed=Decimal("5000.00"),
        housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028, 12, 31),
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        nationality="India",
        job_title_en="Staff",
        job_title_ar="موظف",
        department="HR",
        hire_date=date(2025, 1, 1)
    )
    db_in.add(emp_in)
    db_in.commit()
    db_in.close()

    # Upload UAE document for UAE tenant: Should succeed
    file_payload = {"file": ("test.pdf", b"pdfcontent", "application/pdf")}
    form_data = {
        "employee_id": "emp-uae-id",
        "document_type": "labor_card",
        "document_number": "123456",
        "issue_date": "2025-01-01",
        "expiry_date": "2027-01-01",
        "issuing_authority": "MOHRE",
        "issuing_emirate": "Dubai",
        "notes": "Testing upload"
    }
    
    resp = client.post("/api/v1/documents/upload", data=form_data, files=file_payload, headers=uae_headers)
    assert resp.status_code == 200
    
    # Upload UAE document for India tenant: Should fail (reject labor_card)
    form_data_in = form_data.copy()
    form_data_in["employee_id"] = "emp-in-id"
    form_data_in["document_type"] = "labor_card" # Invalid for India
    
    resp_in = client.post("/api/v1/documents/upload", data=form_data_in, files=file_payload, headers=in_headers)
    assert resp_in.status_code == 400
    assert "not valid for region" in resp_in.json()["detail"]
    
    # Upload valid India document for India tenant: Should succeed
    form_data_in["document_type"] = "pan_card" # Valid for India
    resp_in_ok = client.post("/api/v1/documents/upload", data=form_data_in, files=file_payload, headers=in_headers)
    assert resp_in_ok.status_code == 200


def test_wps_validation_regression():
    db = REGIONAL_SESSIONS["me-central-1"]()
    # Create employee with expired visa in DBTrackedDocument (alias DBEmployeeDocument)
    emp = DBEmployee(state=None, 
        id="emp-regression",
        mohre_labour_card_number="55555555555555",
        full_name_en="Jane Regression",
        full_name_ar="جين",
        bank_code="ENBD",
        iban="AE123456789012345678901",
        basic_salary_aed=Decimal("5000.00"),
        housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028, 12, 31),
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        employment_status=EmploymentStatus.ACTIVE,
        nationality="India",
        job_title_en="Engineer",
        job_title_ar="مهندس",
        department="Engineering",
        hire_date=date(2025, 1, 1)
    )
    db.add(emp)
    
    expired_doc = DBTrackedDocument(
        id="doc-expired-visa-regression",
        user_id="emp-regression",
        tenant_id="tenant-regression",
        region="me-central-1",
        document_type="visa",
        document_number="V5555",
        issue_date=date(2023, 1, 1),
        expiry_date=date(2026, 6, 1), # Expired before pay date
        status="expired"
    )
    db.add(expired_doc)
    
    run = DBWPSPayrollRun(
        id="run-regression-check",
        run_month="2026-06",
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT
    )
    db.add(run)
    
    line = DBWPSPayrollLine(
        id="line-regression-check",
        run_id="run-regression-check",
        employee_id="emp-regression",
        transfer_amount_aed=Decimal("5000.00"),
        payment_date=date(2026, 6, 28)
    )
    db.add(line)
    db.commit()
    
    try:
        errors = validate_payroll_run("run-regression-check", db, today=date(2026, 6, 28))
        assert any(e.error_code == "WPS-002" for e in errors)
    finally:
        db.close()



