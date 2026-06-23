import pytest
from datetime import date, timedelta
from decimal import Decimal
from fastapi.testclient import TestClient

from wps_backend.database import SessionLocal
from wps_backend.models import DBEmployee, DBInsurancePolicy, DBInsuranceTask, EmploymentStatus
from wps_backend.visa_tracker_models import DBEmployeeDocument, DocumentType
from wps_backend.main import app
import wps_backend.insurance_engine as ins_engine

client = TestClient(app)

@pytest.fixture(scope="module")
def setup_test_employees():
    db = SessionLocal()
    
    # Cleanup previous test data
    db.query(DBInsurancePolicy).delete()
    db.query(DBInsuranceTask).delete()
    db.query(DBEmployeeDocument).delete()
    db.query(DBEmployee).filter(DBEmployee.id.in_(["test-dubai-emp-1", "test-abudhabi-emp-2"])).delete()
    db.commit()
    
    # 1. Dubai Employee (hired 45 days ago, no insurance initially)
    dubai_emp = DBEmployee(state=None, 
        id="test-dubai-emp-1",
        mohre_labour_card_number="MOHRE-INS-DUB-1",
        full_name_en="Dubai Insured Employee",
        full_name_ar="موظف دبي",
        bank_code="ADCB",
        iban="AE000000000000000000001",
        basic_salary_aed=Decimal("10000.00"),
        housing_allowance_aed=Decimal("3000.00"),
        visa_expiry=date.today() + timedelta(days=365),
        labour_card_expiry=date.today() + timedelta(days=365),
        emirates_id_expiry=date.today() + timedelta(days=365),
        employment_status=EmploymentStatus.ACTIVE,
        nationality="Indian",
        job_title_en="Engineer",
        job_title_ar="مهندس",
        department="IT Dubai",
        hire_date=date.today() - timedelta(days=45),
        dependants=[]
    )
    
    # 2. Abu Dhabi Employee (hired 45 days ago, 1 dependant, no insurance initially)
    abudhabi_emp = DBEmployee(state=None, 
        id="test-abudhabi-emp-2",
        mohre_labour_card_number="MOHRE-INS-AD-2",
        full_name_en="Abu Dhabi Insured Employee",
        full_name_ar="موظف أبوظبي",
        bank_code="ADCB",
        iban="AE000000000000000000002",
        basic_salary_aed=Decimal("15000.00"),
        housing_allowance_aed=Decimal("4000.00"),
        visa_expiry=date.today() + timedelta(days=365),
        labour_card_expiry=date.today() + timedelta(days=365),
        emirates_id_expiry=date.today() + timedelta(days=365),
        employment_status=EmploymentStatus.ACTIVE,
        nationality="Jordanian",
        job_title_en="Manager",
        job_title_ar="مدير",
        department="Finance Abu Dhabi",
        hire_date=date.today() - timedelta(days=45),
        dependants=[
            {"name": "Dep Wife", "relationship": "Spouse", "dob": "1992-05-15"}
        ]
    )
    
    db.add(dubai_emp)
    db.add(abudhabi_emp)
    db.commit()
    
    # Add visa documents to establish issuing emirate
    doc_dubai = DBEmployeeDocument(
        id="doc-dubai-1",
        employee_id="test-dubai-emp-1",
        document_type=DocumentType.RESIDENCE_VISA,
        document_number="VISA-DUB-111",
        issue_date=date.today() - timedelta(days=45),
        expiry_date=date.today() + timedelta(days=365),
        issuing_authority="GDRFA",
        issuing_emirate="Dubai",
        created_by="test-admin"
    )
    
    doc_abudhabi = DBEmployeeDocument(
        id="doc-abudhabi-2",
        employee_id="test-abudhabi-emp-2",
        document_type=DocumentType.RESIDENCE_VISA,
        document_number="VISA-AD-222",
        issue_date=date.today() - timedelta(days=45),
        expiry_date=date.today() + timedelta(days=365),
        issuing_authority="ICP",
        issuing_emirate="Abu Dhabi",
        created_by="test-admin"
    )
    
    db.add(doc_dubai)
    db.add(doc_abudhabi)
    db.commit()
    db.close()
    
    yield
    
    # Cleanup after tests
    db = SessionLocal()
    db.query(DBInsurancePolicy).delete()
    db.query(DBInsuranceTask).delete()
    db.query(DBEmployeeDocument).delete()
    db.query(DBEmployee).filter(DBEmployee.id.in_(["test-dubai-emp-1", "test-abudhabi-emp-2"])).delete()
    db.commit()
    db.close()


def test_coverage_gaps(setup_test_employees):
    db = SessionLocal()
    current_date = date.today()
    
    # Initially, both employees are hired >30 days ago and have no active insurance policy, so both must have gaps.
    gaps = ins_engine.check_company_coverage_gaps(db, current_date)
    
    dubai_gap = next((g for g in gaps if g["employee_id"] == "test-dubai-emp-1"), None)
    abudhabi_gap = next((g for g in gaps if g["employee_id"] == "test-abudhabi-emp-2"), None)
    
    assert dubai_gap is not None
    assert dubai_gap["emirate"] == "dubai"
    assert dubai_gap["uncovered_individuals"] == 1
    
    assert abudhabi_gap is not None
    assert abudhabi_gap["emirate"] == "abu_dhabi"
    # Employee + 1 dependant = 2 uncovered individuals
    assert abudhabi_gap["uncovered_individuals"] == 2
    
    # Create active policy for Dubai employee
    policy_dubai = DBInsurancePolicy(
        employee_id="test-dubai-emp-1",
        provider_name="AXA",
        policy_number="POL-DUB-1",
        card_number="CRD-DUB-1",
        plan_type="EBP",
        emirate_compliance=["dubai_dha"],
        coverage_start_date=current_date - timedelta(days=10),
        coverage_end_date=current_date + timedelta(days=300),
        premium_annual_aed=Decimal("3500.00"),
        employer_paid_aed=Decimal("3500.00"),
        employee_paid_aed=Decimal("0.00"),
        covers_dependants=False,
        status="ACTIVE"
    )
    db.add(policy_dubai)
    db.commit()
    
    # Verify Dubai gap is now resolved
    gaps_after = ins_engine.check_company_coverage_gaps(db, current_date)
    dubai_gap_after = next((g for g in gaps_after if g["employee_id"] == "test-dubai-emp-1"), None)
    assert dubai_gap_after is None
    
    db.close()


def test_insurance_fine_calculation(setup_test_employees):
    db = SessionLocal()
    current_date = date.today()
    
    # Dubai employee has an active policy (no fines).
    # Abu Dhabi employee is still uncovered. They were hired 45 days ago.
    # The first 30 days are exempt. Uncovered period = 45 - 30 = 15 days.
    # 15 days is <= 30, so it counts as 1 month fine (AED 500) for employee AND 1 month fine (AED 500) for the dependant.
    # Total fine exposure for Abu Dhabi = 2 * 500 = 1000.0 AED.
    fines = ins_engine.fine_exposure_calculator(db, current_date)
    
    assert fines["dubai_exposure_aed"] == 0.0
    assert fines["abudhabi_exposure_aed"] == 1000.0
    assert fines["total_aed"] == 1000.0
    
    # Now, test with a longer hire period. If we change Abu Dhabi employee's hire date to 95 days ago:
    # Days past hire = 95. Uncovered days = 95 - 30 = 65 days.
    # 65 days = 3 months (65 // 30 = 2, remainder 5 -> 3 months).
    # Fine should be 3 * 500 = 1500 AED per individual. Total = 3000 AED.
    emp_ad = db.query(DBEmployee).filter(DBEmployee.id == "test-abudhabi-emp-2").first()
    emp_ad.hire_date = current_date - timedelta(days=95)
    db.commit()
    
    fines_extended = ins_engine.fine_exposure_calculator(db, current_date)
    assert fines_extended["abudhabi_exposure_aed"] == 3000.0
    
    # Reset hire date
    emp_ad.hire_date = current_date - timedelta(days=45)
    db.commit()
    db.close()


def test_grace_period(setup_test_employees):
    db = SessionLocal()
    current_date = date.today()
    
    # Let's remove existing policies
    db.query(DBInsurancePolicy).delete()
    db.commit()
    
    # Create an expired policy in grace period (expired 15 days ago) for Dubai employee
    policy_dubai_grace = DBInsurancePolicy(
        employee_id="test-dubai-emp-1",
        provider_name="AXA",
        policy_number="POL-DUB-1-GRACE",
        card_number="CRD-DUB-1-GRACE",
        plan_type="EBP",
        emirate_compliance=["dubai_dha"],
        coverage_start_date=current_date - timedelta(days=380),
        coverage_end_date=current_date - timedelta(days=15), # expired 15 days ago
        premium_annual_aed=Decimal("3500.00"),
        employer_paid_aed=Decimal("3500.00"),
        employee_paid_aed=Decimal("0.00"),
        covers_dependants=False,
        status="GRACE_PERIOD" # Active renewal in progress
    )
    db.add(policy_dubai_grace)
    db.commit()
    
    # Dubai DHA allows a 30-day grace period for renewals in progress. Since it's only 15 days past expiry,
    # fine exposure for Dubai should be 0.0 AED.
    fines = ins_engine.fine_exposure_calculator(db, current_date)
    assert fines["dubai_exposure_aed"] == 0.0
    
    # If the policy expired 35 days ago (past the 30-day grace period), fine should be computed
    # retroactive to the expiry date (35 days = 2 months = 1000 AED).
    policy_dubai_grace.coverage_end_date = current_date - timedelta(days=35)
    db.commit()
    
    fines_past_grace = ins_engine.fine_exposure_calculator(db, current_date)
    assert fines_past_grace["dubai_exposure_aed"] == 1000.0
    
    db.close()


def test_dependant_tracking(setup_test_employees):
    db = SessionLocal()
    current_date = date.today()
    
    # Delete existing policies
    db.query(DBInsurancePolicy).delete()
    db.commit()
    
    # Create active policy for Abu Dhabi employee that covers employee BUT NOT dependants
    policy_ad = DBInsurancePolicy(
        employee_id="test-abudhabi-emp-2",
        provider_name="Daman",
        policy_number="POL-AD-2",
        card_number="CRD-AD-2",
        plan_type="Enhanced",
        emirate_compliance=["abudhabi_doh"],
        coverage_start_date=current_date - timedelta(days=10),
        coverage_end_date=current_date + timedelta(days=300),
        premium_annual_aed=Decimal("8000.00"),
        employer_paid_aed=Decimal("8000.00"),
        employee_paid_aed=Decimal("0.00"),
        covers_dependants=False, # Does not cover dependants!
        status="ACTIVE"
    )
    db.add(policy_ad)
    db.commit()
    
    # In Abu Dhabi, dependants must be covered. Since covers_dependants is False,
    # the 1 dependant is uncovered and triggers a gap & fine.
    gaps = ins_engine.check_company_coverage_gaps(db, current_date)
    abudhabi_gap = next((g for g in gaps if g["employee_id"] == "test-abudhabi-emp-2"), None)
    
    assert abudhabi_gap is not None
    assert abudhabi_gap["uncovered_individuals"] == 1
    assert "Policy does not cover dependants" in abudhabi_gap["reason"]
    
    # Fine exposure should show 1 individual * 1 month = 500 AED.
    # Note: policy started 10 days ago, so the dependant is uncovered since policy start date (10 days = 1 month).
    fines = ins_engine.fine_exposure_calculator(db, current_date)
    assert fines["abudhabi_exposure_aed"] == 500.0
    
    # Now update the policy to cover dependants, but do not list "Dep Wife" in the covered list
    policy_ad.covers_dependants = True
    policy_ad.dependants_covered = [
        {"name": "Dep Child", "relationship": "Child", "dob": "2018-01-01", "coverage_end": (current_date + timedelta(days=300)).isoformat()}
    ]
    db.commit()
    
    gaps_mismatch = ins_engine.check_company_coverage_gaps(db, current_date)
    gap_mismatch = next((g for g in gaps_mismatch if g["employee_id"] == "test-abudhabi-emp-2"), None)
    assert gap_mismatch is not None
    assert "not covered under policy" in gap_mismatch["reason"]
    
    # Now list "Dep Wife" in the covered list but with an expired coverage date
    policy_ad.dependants_covered = [
        {"name": "Dep Wife", "relationship": "Spouse", "dob": "1992-05-15", "coverage_end": (current_date - timedelta(days=5)).isoformat()}
    ]
    db.commit()
    
    gaps_expired = ins_engine.check_company_coverage_gaps(db, current_date)
    gap_expired = next((g for g in gaps_expired if g["employee_id"] == "test-abudhabi-emp-2"), None)
    assert gap_expired is not None
    assert "coverage expired" in gap_expired["reason"]
    
    db.close()
