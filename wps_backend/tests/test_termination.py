import pytest
from datetime import date, timedelta
from decimal import Decimal
from fastapi.testclient import TestClient

from wps_backend.models import DBEmployee, EmploymentStatus
from wps_backend.main import app

client = TestClient(app)

@pytest.fixture(scope="module")
def setup_test_employee():
    from wps_backend.database import SessionLocal
    db = SessionLocal()
    emp_id = "test-termination-emp-999"
    
    # Clean up
    db.query(DBEmployee).filter(DBEmployee.id == emp_id).delete()
    db.commit()
    
    emp = DBEmployee(state=None, 
        id=emp_id,
        full_name_en="Immigration Test Employee",
        full_name_ar="موظف تجريبي",
        bank_code="ADCB",
        iban="AE000000000000000000009",
        basic_salary_aed=Decimal("15000.00"),
        housing_allowance_aed=Decimal("5000.00"),
        visa_expiry=date(2027, 12, 31),
        labour_card_expiry=date(2027, 12, 31),
        emirates_id_expiry=date(2027, 12, 31),
        employment_status=EmploymentStatus.ACTIVE,
        nationality="Indian",
        job_title_en="Specialist",
        job_title_ar="أخصائي",
        department="Operations",
        hire_date=date(2022, 1, 1)
    )
    db.add(emp)
    db.commit()
    db.close()
    
    yield emp_id
    
    db = SessionLocal()
    db.query(DBEmployee).filter(DBEmployee.id == emp_id).delete()
    db.commit()
    db.close()


def test_awol_triggers_ban(setup_test_employee):
    """AWOL termination -> employee_ban_likely=True, MOHRE report required."""
    payload = {
        "employee_id": setup_test_employee,
        "termination_type": "awol",
        "reason": "Absent for 8 consecutive days",
        "last_working_date": date.today().isoformat(),
        "outstanding_salary_aed": 0.0,
        "gratuity_calculated_aed": 0.0,
        "passport_returned": True
    }
    response = client.post("/api/v1/termination/assess-risk", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["employee_ban_likely"] is True
    
    # Check if MOHRE Absence Report is in the required steps
    m_forms = [step.get("mohre_form") for step in data["required_steps"] if step.get("mohre_form") is not None]
    assert "MOHRE Absence Report (abandonment)" in m_forms


def test_visa_cancellation_deadline(setup_test_employee):
    """last working day + 31 days -> AED 500/day fine warning."""
    # We initiate a termination with last working date 31 days ago
    last_working = date.today() - timedelta(days=31)
    payload = {
        "employee_id": setup_test_employee,
        "termination_type": "resignation",
        "reason": "Resigned",
        "last_working_date": last_working.isoformat(),
        "outstanding_salary_aed": 0.0,
        "gratuity_calculated_aed": 0.0,
        "passport_returned": True
    }
    
    # First, test direct assess-risk endpoint
    response = client.post("/api/v1/termination/assess-risk", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "HIGH"
    
    overdue_risks = [r for r in data["employer_risks"] if r["risk"] == "Visa Cancellation Overdue"]
    assert len(overdue_risks) == 1
    assert overdue_risks[0]["fine_aed"] == 500.0  # 31 - 30 = 1 day overdue * 500 = 500.0


def test_article_44_documentation_check(setup_test_employee):
    """cause termination without investigation docs -> CRITICAL risk."""
    payload = {
        "employee_id": setup_test_employee,
        "termination_type": "termination_for_cause",
        "reason": "Proven theft",
        "last_working_date": date.today().isoformat(),
        "outstanding_salary_aed": 0.0,
        "gratuity_calculated_aed": 0.0,
        "investigation_conducted": False,
        "notice_issued": False,
        "passport_returned": True
    }
    response = client.post("/api/v1/termination/assess-risk", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "CRITICAL"
    
    unprocedural_risks = [r for r in data["employer_risks"] if r["risk"] == "Unprocedural Termination for Cause"]
    assert len(unprocedural_risks) == 1


def test_final_salary_14_day_rule(setup_test_employee):
    """salary not paid after 14 days -> BLOCKING status."""
    last_working = date.today() - timedelta(days=15)
    payload = {
        "employee_id": setup_test_employee,
        "termination_type": "resignation",
        "reason": "Resigned",
        "last_working_date": last_working.isoformat(),
        "outstanding_salary_aed": 1000.0,
        "gratuity_calculated_aed": 0.0,
        "passport_returned": True
    }
    response = client.post("/api/v1/termination/assess-risk", json=payload)
    assert response.status_code == 200
    data = response.json()
    
    # Blocker check
    assert "Outstanding salary must be paid (Article 56)" in data["blockers"]
    
    # Overdue salary risk check
    salary_risks = [r for r in data["employer_risks"] if r["risk"] == "Final Salary Payment Overdue"]
    assert len(salary_risks) == 1
    assert data["risk_level"] == "HIGH"


def test_passport_retention_illegal(setup_test_employee):
    """passport not returned -> CRITICAL with immediate action."""
    payload = {
        "employee_id": setup_test_employee,
        "termination_type": "resignation",
        "reason": "Resigned",
        "last_working_date": date.today().isoformat(),
        "outstanding_salary_aed": 0.0,
        "gratuity_calculated_aed": 0.0,
        "passport_returned": False
    }
    response = client.post("/api/v1/termination/assess-risk", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "CRITICAL"
    
    passport_risks = [r for r in data["employer_risks"] if r["risk"] == "Illegal Passport Retention"]
    assert len(passport_risks) == 1
    assert "Passport must be returned to employee (illegal to retain)" in data["blockers"]
