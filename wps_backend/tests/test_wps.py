import pytest
from datetime import date, datetime
from decimal import Decimal
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from wps_backend.database import Base
# Make sure visa tracker, emiratization and worker models are registered
import wps_backend.visa_tracker_models
import wps_backend.emiratization_models
import wps_backend.worker_models



from wps_backend.models import (
    DBEmployee, DBWPSPayrollRun, DBWPSPayrollLine, 
    EmploymentStatus, WPSErrorCode, ErrorSeverity, 
    PayrollRunStatus, ValidationStatus
)
from wps_backend.sif_generator import generate_sif_file, to_fils
from wps_backend.validators import validate_payroll_run
from wps_backend.utils import format_aed

# Memory database for running tests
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

def test_fils_conversion_precision():
    """AED 3,456.78 -> 345678 fils, check floating point precision."""
    assert to_fils(Decimal("3456.78")) == 345678
    assert to_fils(Decimal("0.01")) == 1
    assert to_fils(Decimal("100.00")) == 10000
    assert to_fils(Decimal("10.25")) == 1025

def test_aed_formatting_locale():
    """Verify UAE currency formatting for English and Arabic RTL."""
    amt = Decimal("12450.00")
    assert format_aed(amt, "en") == "AED 12,450.00"
    assert format_aed(amt, "ar") == "١٢،٤٥٠٫٠٠ د.إ"

def test_validator_salary_below_contract(db_session):
    """Test transfer_amount < employee.total_contracted_salary_aed."""
    emp = DBEmployee(state=None, 
        id="emp-1",
        mohre_labour_card_number="12345678901234",
        full_name_en="John Doe",
        full_name_ar="جون دو",
        bank_code="ENBD",
        iban="AE123456789012345678901",
        basic_salary_aed=Decimal("4000.00"),
        housing_allowance_aed=Decimal("1000.00"), # Total contract CTC: 5000.00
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
    db_session.add(emp)
    
    run = DBWPSPayrollRun(
        id="run-1",
        run_month="2026-06",
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT
    )
    db_session.add(run)
    
    line = DBWPSPayrollLine(
        id="line-1",
        run_id="run-1",
        employee_id="emp-1",
        transfer_amount_aed=Decimal("4999.00"), # 1.00 below contract CTC
        payment_date=date(2026, 6, 28)
    )
    db_session.add(line)
    db_session.commit()
    
    errors = validate_payroll_run("run-1", db_session, today=date(2026, 6, 28))
    below_contract_errors = [e for e in errors if e.error_code == WPSErrorCode.SALARY_BELOW_CONTRACT]
    assert len(below_contract_errors) > 0
    assert below_contract_errors[0].severity == ErrorSeverity.BLOCKING

def test_validator_expired_visa(db_session):
    """Test visa_expiry < payment_date blocks transfer."""
    emp = DBEmployee(state=None, 
        id="emp-1",
        mohre_labour_card_number="12345678901234",
        full_name_en="John Doe",
        full_name_ar="جون دو",
        bank_code="ENBD",
        iban="AE123456789012345678901",
        basic_salary_aed=Decimal("5000.00"),
        housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2026, 6, 27), # Expired yesterday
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
    
    run = DBWPSPayrollRun(
        id="run-1",
        run_month="2026-06",
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT
    )
    db_session.add(run)
    
    line = DBWPSPayrollLine(
        id="line-1",
        run_id="run-1",
        employee_id="emp-1",
        transfer_amount_aed=Decimal("5000.00"),
        payment_date=date(2026, 6, 28) # Pay date today
    )
    db_session.add(line)
    db_session.commit()
    
    errors = validate_payroll_run("run-1", db_session, today=date(2026, 6, 28))
    visa_errors = [e for e in errors if e.error_code == WPSErrorCode.VISA_EXPIRED]
    assert len(visa_errors) > 0
    assert visa_errors[0].severity == ErrorSeverity.BLOCKING

def test_validator_terminated_employee(db_session):
    """Test terminated employee blocks transfer."""
    emp = DBEmployee(state=None, 
        id="emp-1",
        mohre_labour_card_number="12345678901234",
        full_name_en="John Doe",
        full_name_ar="جون دو",
        bank_code="ENBD",
        iban="AE123456789012345678901",
        basic_salary_aed=Decimal("5000.00"),
        housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028, 12, 31),
        labour_card_expiry=date(2028, 12, 31),
        emirates_id_expiry=date(2028, 12, 31),
        employment_status=EmploymentStatus.TERMINATED,
        termination_date=date(2026, 5, 15), # Terminated last month
        nationality="India",
        job_title_en="Engineer",
        job_title_ar="مهندس",
        department="Engineering",
        hire_date=date(2025, 1, 1)
    )
    db_session.add(emp)
    
    run = DBWPSPayrollRun(
        id="run-1",
        run_month="2026-06",
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT
    )
    db_session.add(run)
    
    line = DBWPSPayrollLine(
        id="line-1",
        run_id="run-1",
        employee_id="emp-1",
        transfer_amount_aed=Decimal("5000.00"),
        payment_date=date(2026, 6, 28)
    )
    db_session.add(line)
    db_session.commit()
    
    errors = validate_payroll_run("run-1", db_session, today=date(2026, 6, 28))
    term_errors = [e for e in errors if e.error_code == WPSErrorCode.EMPLOYEE_TERMINATED]
    assert len(term_errors) > 0
    assert term_errors[0].severity == ErrorSeverity.BLOCKING

def test_sif_generation_format(db_session):
    """Verify each character position in generated SIF detail lines."""
    emp = DBEmployee(state=None, 
        id="emp-1",
        mohre_labour_card_number="12345678901234",
        full_name_en="John Doe",
        full_name_ar="جون دو",
        bank_code="ENBD", # Approved routing code: 0260001016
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
    db_session.add(emp)
    
    run = DBWPSPayrollRun(
        id="run-1",
        run_month="2026-06",
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT
    )
    db_session.add(run)
    
    line = DBWPSPayrollLine(
        id="line-1",
        run_id="run-1",
        employee_id="emp-1",
        transfer_amount_aed=Decimal("5000.00"), # 500,000 fils
        payment_date=date(2026, 6, 28)
    )
    db_session.add(line)
    db_session.commit()
    
    sif, _ = generate_sif_file("run-1", db_session, employer_code="AETHER123")
    sif_lines = sif.splitlines()
    
    # Check lines: Header, 1 Detail, Trailer
    assert len(sif_lines) == 3
    detail = sif_lines[1]
    
    # - Position 1-4: "HRWP"
    assert detail[0:4] == "HRWP"
    # - Position 5-18: Employer Code (padded: "AETHER123     ")
    assert detail[4:18] == "AETHER123     "
    # - Position 19-28: Bank routing (ENBD = "0260001016")
    assert detail[18:28] == "0260001016"
    # - Position 29-42: Labour Card (12345678901234)
    assert detail[28:42] == "12345678901234"
    # - Position 43-52: IBAN last 10 digits ("12345678901"[-10:] -> "2345678901")
    assert detail[42:52] == "2345678901"
    # - Position 53-66: Salary in fils (500000 -> "00000000500000")
    assert detail[52:66] == "00000000500000"
    # - Position 67-74: Payment date (20260628)
    assert detail[66:74] == "20260628"
    # - Position 75-80: Sequence number ("000001")
    assert detail[74:80] == "000001"

def test_sif_checksum(db_session):
    """Verify trailer checksum matches sum of all salary amounts in fils mod 999999999."""
    emp1 = DBEmployee(state=None, 
        id="emp-1", mohre_labour_card_number="12345678901234", full_name_en="A", full_name_ar="أ",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.50"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="Engineer", job_title_ar="مهندس", department="Engineering"
    )
    emp2 = DBEmployee(state=None, 
        id="emp-2", mohre_labour_card_number="22345678901234", full_name_en="B", full_name_ar="ب",
        bank_code="FAB", iban="AE123456789012345678902", basic_salary_aed=Decimal("2500.25"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="Engineer", job_title_ar="مهندس", department="Engineering"
    )
    db_session.add(emp1)
    db_session.add(emp2)
    
    run = DBWPSPayrollRun(id="run-1", run_month="2026-06", generated_at=datetime.utcnow(), status=PayrollRunStatus.DRAFT)
    db_session.add(run)
    
    line1 = DBWPSPayrollLine(id="line-1", run_id="run-1", employee_id="emp-1", transfer_amount_aed=Decimal("5000.50"), payment_date=date(2026,6,28))
    line2 = DBWPSPayrollLine(id="line-2", run_id="run-1", employee_id="emp-2", transfer_amount_aed=Decimal("2500.25"), payment_date=date(2026,6,28))
    db_session.add(line1)
    db_session.add(line2)
    db_session.commit()
    
    sif, _ = generate_sif_file("run-1", db_session)
    sif_lines = sif.splitlines()
    trailer = sif_lines[3]
    
    # Trailer structure: "TRWPS" (5) + total_records (6) + checksum (9)
    assert trailer[0:5] == "TRWPS"
    assert trailer[5:11] == "000002"
    
    total_fils = to_fils(Decimal("5000.50")) + to_fils(Decimal("2500.25")) # 500050 + 250025 = 750075
    expected_checksum_str = f"{total_fils % 999999999:09d}"
    assert trailer[11:20] == expected_checksum_str

def test_deadline_alert_day7(db_session, monkeypatch):
    """Verify daily cron logic runs successfully and catches Day 7 alerts."""
    from wps_backend import main
    # Create configuration
    from wps_backend.models import DBAlertConfiguration
    # Clear existing configs to run isolation test
    db_session.query(DBAlertConfiguration).delete()
    config = DBAlertConfiguration(
        id="global",
        alert_day_7=True,
        alert_day_9=True,
        channels=["EMAIL"],
        recipients=["test@aetherlynx.com"]
    )
    db_session.add(config)
    db_session.commit()

    alert_logs = []
    def mock_log_info(msg, *args, **kwargs):
        combined = msg
        if "message" in kwargs:
            combined += f": {kwargs['message']}"
        alert_logs.append(combined)

    monkeypatch.setattr(main.logger, "info", mock_log_info)
    monkeypatch.setattr(main, "SessionLocal", lambda: db_session)
    
    # Set mock date to day 7
    class MockDate(date):
        @classmethod
        def today(cls):
            return date(2026, 7, 7)
            
    monkeypatch.setattr(main, "date", MockDate)
    
    main.check_daily_wps_alerts()
    
    # Verify alert logged trigger
    assert any("WPS Deadline Warning" in log for log in alert_logs)
