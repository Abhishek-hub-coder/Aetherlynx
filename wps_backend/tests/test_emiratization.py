import io
import pytest
from datetime import date, datetime
from decimal import Decimal
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from openpyxl import load_workbook

from wps_backend.database import Base
from wps_backend.models import DBEmployee, EmploymentStatus
from wps_backend.emiratization_models import JobCategory, DBEmiratiEmployee, DBEmiratiHirePipeline
from wps_backend.emiratization_engine import calculate_emiratization_status, what_if_hire, generate_nafis_report

# Memory Database url for testing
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

def test_quota_calculation_exact_boundary(db_session):
    """Verify company is marked compliant/at_risk when exact required percentage target is met."""
    # IT category has a 10% requirement target
    # Total headcount: 10, required: ceil(10 * 10%) = 1 Emirati
    # Mapped employee
    emp_regular = DBEmployee(state=None, 
        id="emp-reg", mohre_labour_card_number="12345678901239", full_name_en="Reg", full_name_ar="ريج",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="IT Developer", job_title_ar="مطور", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp_regular)
    
    emp_emirati = DBEmployee(state=None, 
        id="emp-uae", mohre_labour_card_number="12345678901240", full_name_en="Ali", full_name_ar="علي",
        bank_code="ENBD", iban="AE123456789012345678902", basic_salary_aed=Decimal("15000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="UAE", job_title_en="IT Engineer", job_title_ar="مهندس", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp_emirati)
    db_session.commit()
    
    # Map to EmiratiEmployee table
    em = DBEmiratiEmployee(
        employee_id="emp-uae",
        is_uae_national=True,
        emirates_id="784-1990-1234567-1",
        mohre_nafis_id="NAFIS999",
        job_category=JobCategory.INFORMATION_TECHNOLOGY,
        division="Core Tech",
        salary_aed=Decimal("15000.00"),
        nafis_subsidy_eligible=True,
        nafis_subsidy_monthly_aed=Decimal("5000.00")
    )
    db_session.add(em)
    db_session.commit()
    
    # Total active 2, Emirati 1. Required: ceil(2 * 10% / 100) = 1. Shortfall = 0.
    rep = calculate_emiratization_status("default-company", 2026, 2, db_session)
    it_cat = next(cat for cat in rep.categories if cat.job_category == JobCategory.INFORMATION_TECHNOLOGY)
    assert it_cat.shortfall == 0
    assert it_cat.status in ["compliant", "at_risk"]


def test_fine_calculation_quarterly(db_session):
    """Verify shortfall penalty: 1 shortfall = AED 6,000 * 3 months = AED 18,000."""
    emp = DBEmployee(state=None, 
        id="emp-reg", mohre_labour_card_number="12345678901239", full_name_en="Reg", full_name_ar="ريج",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="IT Developer", job_title_ar="مطور", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp)
    db_session.commit()
    
    # Headcount: 1, Emirati: 0. IT Target: 10% -> required: 1. Shortfall = 1. Fine = 1 * 6000 * 3 = 18,000.
    rep = calculate_emiratization_status("default-company", 2026, 2, db_session)
    it_cat = next(cat for cat in rep.categories if cat.job_category == JobCategory.INFORMATION_TECHNOLOGY)
    assert it_cat.shortfall == 1
    assert it_cat.fine_exposure_aed == Decimal("18000.00")

def test_subsidy_offset(db_session):
    """Verify net cost computation: Fine exposure offset by active eligible Nafis subsidies."""
    # Headcount IT: 1 non-Emirati. Fine Q2: 18000
    # Add active Emirati in Finance Category (Target 10%)
    emp_reg = DBEmployee(state=None, 
        id="emp-reg", mohre_labour_card_number="12345678901239", full_name_en="Reg", full_name_ar="ريج",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="IT Developer", job_title_ar="مطور", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp_reg)
    
    emp_uae = DBEmployee(state=None, 
        id="emp-uae", mohre_labour_card_number="12345678901240", full_name_en="Ali", full_name_ar="علي",
        bank_code="ENBD", iban="AE123456789012345678902", basic_salary_aed=Decimal("15000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="UAE", job_title_en="Finance Lead", job_title_ar="رئيس مالية", department="Finance", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp_uae)
    db_session.commit()
    
    em = DBEmiratiEmployee(
        employee_id="emp-uae",
        is_uae_national=True,
        emirates_id="784-1990-1234567-1",
        mohre_nafis_id="NAFIS999",
        job_category=JobCategory.FINANCE_ACCOUNTING,
        division="Finance division",
        salary_aed=Decimal("15000.00"),
        nafis_subsidy_eligible=True,
        nafis_subsidy_monthly_aed=Decimal("5000.00") # Q2 subsidy: 5000 * 3 = 15000
    )
    db_session.add(em)
    db_session.commit()
    
    rep = calculate_emiratization_status("default-company", 2026, 2, db_session)
    # Gross fine: IT shortfall 1 -> 18,000 fine.
    # Finance: headcount 1, Emirati 1. Target 10% -> required 1. Shortfall 0.
    # Total gross fine: 18,000. Total subsidy: 5000 * 3 = 15,000.
    # Net cost: 18,000 - 15,000 = 3000
    assert rep.total_fine_exposure_aed == Decimal("18000.00")
    assert rep.total_subsidy_receivable_aed == Decimal("15000.00")
    assert rep.net_cost_aed == Decimal("3000.00")

def test_what_if_modeller(db_session):
    """Verify scenario slider decreases shortfall fine correctly when adding hypothetical hires."""
    emp = DBEmployee(state=None, 
        id="emp-reg", mohre_labour_card_number="12345678901239", full_name_en="Reg", full_name_ar="ريج",
        bank_code="ENBD", iban="AE123456789012345678901", basic_salary_aed=Decimal("5000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="India", job_title_en="IT Developer", job_title_ar="مطور", department="Engineering", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp)
    db_session.commit()
    
    # Base shortfall in IT is 1 (fine 18,000). Add 1 hypothetical hire -> shortfall drops to 0. Fine drops to 0.
    res = what_if_hire("default-company", JobCategory.INFORMATION_TECHNOLOGY, 1, db_session)
    assert res["old_shortfall"] == 1
    assert res["new_shortfall"] == 0
    assert res["fine_reduction_aed"] == 18000.0
    assert res["new_fine_exposure_aed"] == 0.0

def test_nafis_report_arabic_columns(db_session):
    """Verify columns structure and Arabic RTL configuration mappings in generated Excel worksheet."""
    emp_uae = DBEmployee(state=None, 
        id="emp-uae", mohre_labour_card_number="12345678901240", full_name_en="Ali", full_name_ar="علي",
        bank_code="ENBD", iban="AE123456789012345678902", basic_salary_aed=Decimal("15000.00"), housing_allowance_aed=Decimal("0.00"),
        visa_expiry=date(2028,12,31), labour_card_expiry=date(2028,12,31), emirates_id_expiry=date(2028,12,31), hire_date=date(2025,1,1),
        nationality="UAE", job_title_en="Finance Lead", job_title_ar="رئيس مالية", department="Finance", employment_status=EmploymentStatus.ACTIVE
    )
    db_session.add(emp_uae)
    db_session.commit()
    
    em = DBEmiratiEmployee(
        employee_id="emp-uae",
        is_uae_national=True,
        emirates_id="784-1990-1234567-1",
        mohre_nafis_id="NAFIS999",
        job_category=JobCategory.FINANCE_ACCOUNTING,
        division="Finance division",
        salary_aed=Decimal("15000.00"),
        nafis_subsidy_eligible=True,
        nafis_subsidy_monthly_aed=Decimal("5000.00")
    )
    db_session.add(em)
    db_session.commit()
    
    xlsx_bytes = generate_nafis_report("default-company", 2026, 2, db_session)
    assert len(xlsx_bytes) > 0
    
    wb = load_workbook(io.BytesIO(xlsx_bytes))
    ws = wb["Employee List"]
    
    # Check Header cell styling and text
    assert ws.cell(1, 2).value == "Employee Name (Arabic)"
    assert ws.cell(1, 3).value == "Employee Name (English)"
    
    # Check data row
    assert ws.cell(2, 2).value == "علي"
    assert ws.cell(2, 3).value == "Ali"
    assert ws.cell(2, 4).value == "784-1990-1234567-1"
