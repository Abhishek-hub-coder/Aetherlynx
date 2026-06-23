import pytest
from datetime import date
from decimal import Decimal
from fastapi.testclient import TestClient

from wps_backend.models import DBEmployee, DBGratuityAccrual, EmploymentStatus
from wps_backend.gratuity_engine import (
    GratuityCalculator, GratuityResult, get_employee_jurisdiction,
    calculate_gratuity_payout, calculate_monthly_accrual,
    run_monthly_gratuity_accrual
)
from wps_backend.main import app

class MockEmployee:
    def __init__(self, id, full_name_en, hire_date, basic_salary_aed, department="HR", job_title_en="Staff"):
        self.id = id
        self.full_name_en = full_name_en
        self.hire_date = hire_date
        self.basic_salary_aed = Decimal(str(basic_salary_aed))
        self.department = department
        self.job_title_en = job_title_en

def test_gratuity_not_eligible():
    # Less than 1 year (e.g. 360 days)
    emp = MockEmployee("emp-1", "John Doe", date(2025, 6, 20), 10000)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 15), "employer_termination", "mainland")
    assert res.years_of_service < Decimal("1.00")
    assert res.net_gratuity_aed == Decimal("0.00")
    assert "less than the 1-year eligibility" in res.calculation_breakdown

def test_gratuity_exactly_1_year():
    # Exactly 1 year (365 days)
    emp = MockEmployee("emp-2", "Jane Doe", date(2025, 6, 14), 10000)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 14), "employer_termination", "mainland")
    assert res.years_of_service == Decimal("1.00")
    # 21 days * (10000 / 30) = 7000.00
    assert res.net_gratuity_aed == Decimal("7000.00")

def test_gratuity_exactly_5_years():
    # Exactly 5 years
    emp = MockEmployee("emp-3", "Alice Smith", date(2021, 6, 14), 10000)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 14), "employer_termination", "mainland")
    assert res.years_of_service == Decimal("5.00")
    # 5 * 21 * (10000 / 30) = 105 * 333.333 = 35000.00
    assert res.net_gratuity_aed == Decimal("35000.00")

def test_gratuity_resignation_3y1m():
    # Resignation at 3 years and 1 month (1127 days / 365 = 3.09 years)
    emp = MockEmployee("emp-4", "Bob Jones", date(2023, 5, 14), 15000)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 14), "resignation", "mainland")
    assert res.years_of_service == Decimal("3.09")
    # Gross: 3.09 * 21 * (15000 / 30) = 3.09 * 21 * 500 = 32445.00
    # Resignation payout is 66.7% (reduction 33.3%)
    # Net: 32445 * 0.667 = 21640.815 -> rounds to 21640.82
    assert res.gross_gratuity_aed == Decimal("32445.00")
    assert res.resignation_reduction_percentage == Decimal("33.30")
    assert res.net_gratuity_aed == Decimal("21640.82")

def test_gratuity_resignation_under_3y():
    # Resignation at 2 years
    emp = MockEmployee("emp-5", "Charlie Brown", date(2024, 6, 14), 10000)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 14), "resignation", "mainland")
    assert res.years_of_service == Decimal("2.00")
    # Gross: 2 * 21 * (10000 / 30) = 14000.00
    # Resignation payout is 33.3% (reduction 66.7%)
    # Net: 14000 * 0.333 = 4662.00
    assert res.gross_gratuity_aed == Decimal("14000.00")
    assert res.resignation_reduction_percentage == Decimal("66.70")
    assert res.net_gratuity_aed == Decimal("4662.00")

def test_gratuity_difc_vs_mainland_vs_adgm():
    # 6 years service, resignation, salary 20,000
    emp = MockEmployee("emp-6", "David Miller", date(2020, 6, 14), 20000)
    
    # Mainland
    res_ml = GratuityCalculator.calculate(emp, date(2026, 6, 14), "resignation", "mainland")
    # 5 years @ 21 days + 1 year @ 30 days = 135 days
    # Gross = 135 * (20000 / 30) = 90000.00
    # Resignation at 6 years (5+ years): 100% payout. Net = 90000.00
    assert res_ml.net_gratuity_aed == Decimal("90000.00")
    
    # DIFC
    res_difc = GratuityCalculator.calculate(emp, date(2026, 6, 14), "resignation", "difc")
    # 135 days * 20000/30 = 90000.00. No resignation reduction. Net = 90000.00
    assert res_difc.net_gratuity_aed == Decimal("90000.00")
    
    # ADGM
    res_adgm = GratuityCalculator.calculate(emp, date(2026, 6, 14), "resignation", "adgm")
    # 6 years @ 21 days = 126 days * (20000 / 30) = 84000.00. Net = 84000.00
    assert res_adgm.net_gratuity_aed == Decimal("84000.00")

def test_gratuity_salary_zero():
    emp = MockEmployee("emp-7", "Zero Sal", date(2020, 6, 14), 0)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 14), "employer_termination", "mainland")
    assert res.net_gratuity_aed == Decimal("0.00")
    assert res.gross_gratuity_aed == Decimal("0.00")

def test_gratuity_mainland_cap():
    # 35 years service, basic salary 10,000
    emp = MockEmployee("emp-8", "Old Guard", date(1991, 6, 14), 10000)
    res = GratuityCalculator.calculate(emp, date(2026, 6, 14), "employer_termination", "mainland")
    # Cap is 24 months basic salary = 240,000.00
    assert res.is_capped is True
    assert res.net_gratuity_aed == Decimal("240000.00")
    
    # Same employee in DIFC (no cap)
    res_difc = GratuityCalculator.calculate(emp, date(2026, 6, 14), "employer_termination", "difc")
    assert res_difc.is_capped is False
    assert res_difc.net_gratuity_aed > Decimal("240000.00")

def test_gratuity_monthly_accrual():
    # Accrual from day 1 prorated (0.5 years)
    emp = MockEmployee("emp-9", "New Recruit", date(2025, 12, 14), 10000)
    acc = GratuityCalculator.calculate_monthly_accrual(emp, date(2026, 6, 14), "mainland")
    # 0.5 years * 21 days = 10.5 days * (10000 / 30) = 3500.00
    # Note: 182 days / 365 = 0.4986 years -> 0.4986 * 21 * 333.33 = ~3490.41
    assert acc > Decimal("0.00")
    assert abs(acc - Decimal("3500.00")) < Decimal("50.00")

# --- FastAPI Endpoints Integration Tests ---
client = TestClient(app)

class PlainEmployee:
    def __init__(self, id, full_name_en):
        self.id = id
        self.full_name_en = full_name_en

@pytest.fixture
def test_employee_db():
    from wps_backend.database import SessionLocal
    db = SessionLocal()
    emp_id = "test-gratuity-emp-123"
    
    # Delete if exists
    db.query(DBEmployee).filter(DBEmployee.id == emp_id).delete()
    db.query(DBGratuityAccrual).filter(DBGratuityAccrual.employee_id == emp_id).delete()
    db.commit()
    
    # Create a test employee directly in SQLite
    emp = DBEmployee(state=None, 
        id=emp_id,
        full_name_en="Gratuity Test Employee",
        full_name_ar="موظف تجريبي",
        bank_code="CBQ",
        iban="AE000000000000000000001",
        basic_salary_aed=Decimal("12000.00"),
        housing_allowance_aed=Decimal("6000.00"),
        visa_expiry=date(2028, 6, 14),
        labour_card_expiry=date(2028, 6, 14),
        emirates_id_expiry=date(2028, 6, 14),
        employment_status=EmploymentStatus.ACTIVE,
        nationality="Emirati",
        job_title_en="Senior Engineer",
        job_title_ar="مهندس أول",
        department="Engineering",
        hire_date=date(2023, 6, 14)
    )
    db.add(emp)
    db.commit()
    db.close()
    
    yield PlainEmployee(emp_id, "Gratuity Test Employee")
    
    # Cleanup
    db = SessionLocal()
    db.query(DBEmployee).filter(DBEmployee.id == emp_id).delete()
    db.query(DBGratuityAccrual).filter(DBGratuityAccrual.employee_id == emp_id).delete()
    db.commit()
    db.close()

def test_api_gratuity_calculate(test_employee_db):
    payload = {
        "employee_id": test_employee_db.id,
        "termination_date": "2026-06-14",
        "termination_type": "employer_termination",
        "jurisdiction": "mainland"
    }
    response = client.post("/api/v1/gratuity/calculate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["employee_id"] == test_employee_db.id
    assert data["years_of_service"] == 3.00
    # 3 years * 21 days * (12000 / 30) = 3 * 21 * 400 = 25200.00
    assert data["net_gratuity_aed"] == 25200.00

def test_api_company_liability(test_employee_db):
    response = client.get("/api/v1/gratuity/company-liability?as_of_date=2026-06-14")
    assert response.status_code == 200
    data = response.json()
    assert "total_provision_required" in data
    assert "total_accrued" in data
    assert "gap" in data

def test_api_employee_projection(test_employee_db):
    response = client.get(f"/api/v1/gratuity/employee/{test_employee_db.id}/projection")
    assert response.status_code == 200
    data = response.json()
    assert data["employee_id"] == test_employee_db.id
    assert "projections" in data
    assert "year_1" in data["projections"]
    assert "year_3" in data["projections"]
    assert "year_5" in data["projections"]

def test_api_export_gratuity_report(test_employee_db):
    response = client.get("/api/v1/gratuity/export/provision-report?as_of_date=2026-06-14")
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    assert "content-disposition" in response.headers
