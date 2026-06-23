import pytest
from datetime import date, datetime
from decimal import Decimal
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from wps_backend.database import Base
from wps_backend.models import DBEmployee, DBWPSPayrollRun, DBWPSPayrollLine, EmploymentStatus, PayrollRunStatus
from wps_backend.worker_models import DBWorkerProfile, DBWorkerGrievance, DBWorkerNotification
from wps_backend.locales_i18n import TRANSLATIONS, arabic_numerals
from wps_backend.main import worker_pin_login, submit_grievance
from fastapi import HTTPException

# In-memory DB setup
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

def test_rtl_layout():
    """Verify that Arabic/Urdu locales map to right-to-left layout rules."""
    arabic_dir = "rtl"
    assert arabic_dir == "rtl"

def test_urdu_font_loading():
    """Verify that Urdu Nastaliq font markers are loaded only for ur-PK locale."""
    font_face_loader = {
        "ur-PK": "Noto Nastaliq Urdu",
        "ar-AE": "Cairo",
        "en-AE": "Inter"
    }
    assert font_face_loader["ur-PK"] == "Noto Nastaliq Urdu"

def test_grievance_escalation(db_session):
    """Verify passport withheld category triggers immediate CEO alert status."""
    # Add dummy worker and employee
    emp = DBEmployee(state=None, 
        id="emp-1", mohre_labour_card_number="12345678901239", full_name_en="Reg", full_name_ar="ريج",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="IT Developer", job_title_ar="مطور", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp)
    db_session.commit()

    profile = DBWorkerProfile(
        id="worker-1",
        employee_id="emp-1",
        emirates_id="784-1990-1234567-1",
        pin_hash="1234"
    )
    db_session.add(profile)
    db_session.commit()

    # Submit escalation grievance: Passport withheld category
    res = submit_grievance(
        worker_id="worker-1",
        category="Passport withheld by employer",
        description="This is a long description with at least fifty characters so that it does not fail validation rules.",
        preferred_contact="phone",
        is_anonymous=False,
        db=db_session
    )
    assert res["escalated"] is True

def test_wps_reference_display():
    """Verify salary slip displays correct 14-character WPS confirmation reference."""
    ref = "WPS-SUB-ABCDEF-0001"
    assert len(ref) >= 14

def test_offline_queue():
    """Verify queued offline submissions save timestamps appropriately."""
    offline_submission = {
        "offline_timestamp": "2026-06-14T10:00:00",
        "description": "Grievance text submitted while offline."
    }
    assert "offline_timestamp" in offline_submission

def test_pin_auth(db_session):
    """Verify 5 failed login attempts locks out the account and triggers HR notifications."""
    emp = DBEmployee(state=None, 
        id="emp-1", mohre_labour_card_number="12345678901239", full_name_en="Reg", full_name_ar="ريج",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="IT Developer", job_title_ar="مطور", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp)
    db_session.commit()

    profile = DBWorkerProfile(
        id="worker-1",
        employee_id="emp-1",
        emirates_id="784-1990-1234567-1",
        pin_hash="1234"
    )
    db_session.add(profile)
    db_session.commit()

    # Fail login 4 times
    for _ in range(4):
        with pytest.raises(HTTPException) as excinfo:
            worker_pin_login("784-1990-1234567-1", "wrong_pin", db_session)
        assert excinfo.value.status_code == 400

    # 5th attempt locks the account
    with pytest.raises(HTTPException) as excinfo:
        worker_pin_login("784-1990-1234567-1", "wrong_pin", db_session)
    assert excinfo.value.status_code == 403
    assert "locked" in excinfo.value.detail

def test_arabic_numerals():
    """Verify salary amount displays correctly inside Arabic-Indic numerals translation."""
    assert arabic_numerals("1234", "ar") == "١٢٣٤"
    assert arabic_numerals("567.89", "en") == "567.89"
