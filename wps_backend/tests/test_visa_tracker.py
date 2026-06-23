import pytest
import os
import io
from datetime import date, datetime, timedelta
from decimal import Decimal
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from wps_backend.database import Base
from wps_backend.models import (
    DBEmployee, DBWPSPayrollRun, DBWPSPayrollLine, 
    EmploymentStatus, PayrollRunStatus, ValidationStatus
)
from wps_backend.visa_tracker_models import (
    DocumentType, DocumentStatus, RenewalState,
    DBEmployeeDocument, DBDocumentAlert, DBDocumentAuditLog
)
from wps_backend.document_vault import (
    compute_document_status, get_employee_compliance_status,
    encrypt_file_data, decrypt_file_data, calculate_fine_exposure
)
from wps_backend.gdrfa_client import verify_visa_gdrfa
from wps_backend.alert_scheduler import process_and_dispatch_alerts
from wps_backend.workflow_state import validate_state_transition
from wps_backend.validators import validate_payroll_run

# In-memory test db setup
TEST_DATABASE_URL = "sqlite:///:memory:"

@pytest.fixture
def db_session():
    engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

def test_status_computation_boundaries():
    """Verify document status day boundaries: VALID (>90), EXPIRING_SOON (31-90), CRITICAL (0-30), EXPIRED (<0)."""
    curr = date(2026, 6, 14)
    # Valid: 91 days
    assert compute_document_status(curr + timedelta(days=91), curr) == DocumentStatus.VALID
    # Expiring soon: 90 days
    assert compute_document_status(curr + timedelta(days=90), curr) == DocumentStatus.EXPIRING_SOON
    assert compute_document_status(curr + timedelta(days=31), curr) == DocumentStatus.EXPIRING_SOON
    # Critical: 30 days
    assert compute_document_status(curr + timedelta(days=30), curr) == DocumentStatus.CRITICAL
    assert compute_document_status(curr + timedelta(days=0), curr) == DocumentStatus.CRITICAL
    # Expired: -1 day
    assert compute_document_status(curr - timedelta(days=1), curr) == DocumentStatus.EXPIRED

def test_wps_block_on_expired_visa(db_session):
    """Verify expired visa in vault blocks the WPS payroll run validation."""
    # Create employee
    emp = DBEmployee(state=None, 
        id="emp-wps-block",
        mohre_labour_card_number="12345678901235",
        full_name_en="Jane Doe",
        full_name_ar="جين دو",
        bank_code="ENBD",
        iban="AE123456789012345678901",
        basic_salary_aed=Decimal("5000.00"),
        housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028, 12, 31), # Local field is valid
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        employment_status=EmploymentStatus.ACTIVE,
        nationality="India",
        job_title_en="Engineer",
        job_title_ar="مهندس",
        department="Engineering",
        hire_date=date(2025, 1, 1)
    )
    db_session.add(emp)
    
    # Create document that is expired
    expired_doc = DBEmployeeDocument(
        id="doc-expired-visa",
        employee_id="emp-wps-block",
        document_type=DocumentType.RESIDENCE_VISA,
        document_number="V12345",
        issue_date=date(2023, 1, 1),
        expiry_date=date(2026, 6, 1), # Expired before pay date
        issuing_authority="GDRFA",
        issuing_emirate="Dubai",
        status=DocumentStatus.EXPIRED,
        created_by="system_admin"
    )
    db_session.add(expired_doc)
    
    run = DBWPSPayrollRun(
        id="run-block-check",
        run_month="2026-06",
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT
    )
    db_session.add(run)
    
    line = DBWPSPayrollLine(
        id="line-block-check",
        run_id="run-block-check",
        employee_id="emp-wps-block",
        transfer_amount_aed=Decimal("5000.00"),
        payment_date=date(2026, 6, 28)
    )
    db_session.add(line)
    db_session.commit()
    
    errors = validate_payroll_run("run-block-check", db_session, today=date(2026, 6, 28))
    # Should flag expired visa because expired_db_visa check triggered
    assert any(e.error_code == "WPS-002" for e in errors)

@pytest.mark.asyncio
async def test_gdrfa_verification_cache():
    """Verify GDRFA client cache returns cached result on sequential calls."""
    res1 = await verify_visa_gdrfa("passport123", "visa123")
    res2 = await verify_visa_gdrfa("passport123", "visa123")
    assert res1.verified_at == res2.verified_at

def test_alert_deduplication(db_session):
    """Verify that alert scheduler does not dispatch the same milestone alert twice."""
    # Create mock employee
    emp = DBEmployee(state=None, 
        id="emp-alert", full_name_en="Alex", full_name_ar="ألكس",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="Engineer", job_title_ar="مهندس", department="Engineering"
    )
    db_session.add(emp)
    
    # Expiry is 90 days from today
    today = date(2026, 6, 14)
    doc = DBEmployeeDocument(
        id="doc-alert-90",
        employee_id="emp-alert",
        document_type=DocumentType.RESIDENCE_VISA,
        document_number="V111",
        issue_date=today - timedelta(days=365),
        expiry_date=today + timedelta(days=90), # exactly 90 days
        issuing_authority="GDRFA",
        issuing_emirate="Dubai",
        status=DocumentStatus.VALID,
        created_by="system_admin"
    )
    db_session.add(doc)
    db_session.commit()
    
    # Process alerts first time
    process_and_dispatch_alerts(db_session, today)
    alerts = db_session.query(DBDocumentAlert).filter(DBDocumentAlert.document_id == "doc-alert-90").all()
    assert len(alerts) == 1
    assert alerts[0].alert_type == "90_day"
    
    # Process alerts second time
    process_and_dispatch_alerts(db_session, today)
    alerts_after = db_session.query(DBDocumentAlert).filter(DBDocumentAlert.document_id == "doc-alert-90").all()
    assert len(alerts_after) == 1 # Deduplicated, should still be 1

def test_fine_exposure_calculation():
    """Verify correct calculation of fine exposures for overstay visas and monthly cards."""
    ref_date = date(2026, 6, 14)
    # Visa: 10 days overstay -> 100 * 10 = 1000 AED
    assert calculate_fine_exposure(DocumentType.RESIDENCE_VISA, ref_date - timedelta(days=10), ref_date) == Decimal("1000.00")
    # Labour card: 15 days overstay -> 1 month penalty = 1000 AED
    assert calculate_fine_exposure(DocumentType.LABOUR_CARD, ref_date - timedelta(days=15), ref_date) == Decimal("1000.00")
    # Labour card: 35 days overstay -> 2 month penalty = 2000 AED
    assert calculate_fine_exposure(DocumentType.LABOUR_CARD, ref_date - timedelta(days=35), ref_date) == Decimal("2000.00")

def test_document_encryption():
    """Verify uploaded file content is encrypted and not raw plaintext."""
    raw_content = b"SECURE_PASSPORT_DATA_PLAINTEXT"
    enc = encrypt_file_data(raw_content)
    assert enc != raw_content
    dec = decrypt_file_data(enc)
    assert dec == raw_content

def test_renewal_state_machine():
    """Verify valid transitions are allowed and invalid transitions fail."""
    # NOT_STARTED -> INITIATED
    assert validate_state_transition(RenewalState.NOT_STARTED, RenewalState.INITIATED) is True
    # NOT_STARTED -> COMPLETED (invalid)
    assert validate_state_transition(RenewalState.NOT_STARTED, RenewalState.COMPLETED) is False
    # APPROVED -> COMPLETED
    assert validate_state_transition(RenewalState.APPROVED, RenewalState.COMPLETED) is True
    # REJECTED -> IN_PROGRESS
    assert validate_state_transition(RenewalState.REJECTED, RenewalState.IN_PROGRESS) is True
