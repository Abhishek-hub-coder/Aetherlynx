import math
from datetime import date, timedelta
from decimal import Decimal
from sqlalchemy.orm import Session
from wps_backend.models import DBEmployee, DBInsurancePolicy, DBInsuranceTask, EmploymentStatus

def get_employee_emirate(employee: DBEmployee, db: Session) -> str:
    """
    Determine the employee's visa issuing emirate.
    Queries the residence visa document details first, and falls back to department/job title indicators.
    """
    from wps_backend.visa_tracker_models import DBEmployeeDocument
    doc = db.query(DBEmployeeDocument).filter(
        DBEmployeeDocument.employee_id == employee.id,
        DBEmployeeDocument.document_type == "visa"
    ).first()
    if doc and doc.issuing_emirate:
        emirate = doc.issuing_emirate.lower()
        if "dubai" in emirate:
            return "dubai"
        if "abu dhabi" in emirate or "abudhabi" in emirate:
            return "abu_dhabi"
            
    dept = getattr(employee, "department", "").lower()
    if "abu dhabi" in dept or "abudhabi" in dept:
        return "abu_dhabi"
    return "dubai"


def update_policy_status(policy: DBInsurancePolicy, current_date: date):
    """
    Resolves and updates the status of a policy based on the current date.
    """
    if policy.status == "CANCELLED":
        return
        
    if current_date > policy.coverage_end_date:
        days_past = (current_date - policy.coverage_end_date).days
        if days_past <= 30 and policy.status == "GRACE_PERIOD":
            # Keep as GRACE_PERIOD if active
            pass
        else:
            policy.status = "EXPIRED"
    else:
        days_remaining = (policy.coverage_end_date - current_date).days
        if days_remaining <= 7:
            policy.status = "EXPIRING_7_DAYS"
        elif days_remaining <= 30:
            policy.status = "EXPIRING_30_DAYS"
        else:
            policy.status = "ACTIVE"


def check_company_coverage_gaps(db: Session, current_date: date = None) -> list:
    """
    Checks all active employees to find medical insurance coverage gaps.
    For Dubai, checks that the employee has active coverage.
    For Abu Dhabi, checks that both the employee and their dependants have active coverage.
    """
    if current_date is None:
        current_date = date.today()
        
    active_employees = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()
    gaps = []
    
    for emp in active_employees:
        emirate = get_employee_emirate(emp, db)
        
        # Query policies
        policies = db.query(DBInsurancePolicy).filter(DBInsurancePolicy.employee_id == emp.id).all()
        
        active_policy = None
        for p in policies:
            update_policy_status(p, current_date)
            is_valid = False
            if p.status in ["ACTIVE", "EXPIRING_30_DAYS", "EXPIRING_7_DAYS"]:
                is_valid = True
            elif p.status == "GRACE_PERIOD":
                days_past = (current_date - p.coverage_end_date).days
                if days_past <= 30:
                    is_valid = True
            
            if is_valid:
                active_policy = p
                break
                
        # Dubai DHA: Employee only
        if emirate == "dubai":
            if not active_policy:
                days_since_hire = (current_date - emp.hire_date).days
                if days_since_hire > 30:
                    gaps.append({
                        "employee_id": emp.id,
                        "employee_name": emp.full_name_en,
                        "emirate": "dubai",
                        "reason": "Employee has no active medical insurance policy",
                        "uncovered_individuals": 1
                    })
        # Abu Dhabi DoH: Employee + dependants
        elif emirate == "abu_dhabi":
            uncovered_count = 0
            reasons = []
            
            if not active_policy:
                days_since_hire = (current_date - emp.hire_date).days
                if days_since_hire > 30:
                    uncovered_count += 1
                    reasons.append("Employee has no active policy")
            
            dependants = emp.dependants or []
            if len(dependants) > 0:
                if not active_policy:
                    # Without policy, all dependants are uncovered
                    uncovered_count += len(dependants)
                    reasons.append(f"{len(dependants)} dependants uncovered due to missing policy")
                else:
                    if not active_policy.covers_dependants:
                        uncovered_count += len(dependants)
                        reasons.append("Policy does not cover dependants")
                    else:
                        covered_deps = active_policy.dependants_covered or []
                        for dep in dependants:
                            matched_dep = None
                            for cd in covered_deps:
                                if cd.get("name") == dep.get("name"):
                                    matched_dep = cd
                                    break
                            
                            if not matched_dep:
                                uncovered_count += 1
                                reasons.append(f"Dependant '{dep.get('name')}' not covered under policy")
                            else:
                                cov_end_str = matched_dep.get("coverage_end")
                                if cov_end_str:
                                    cov_end = date.fromisoformat(cov_end_str)
                                    if current_date > cov_end:
                                        uncovered_count += 1
                                        reasons.append(f"Dependant '{dep.get('name')}' coverage expired on {cov_end_str}")
                                        
            if uncovered_count > 0:
                gaps.append({
                    "employee_id": emp.id,
                    "employee_name": emp.full_name_en,
                    "emirate": "abu_dhabi",
                    "reason": "; ".join(reasons),
                    "uncovered_individuals": uncovered_count
                })
                
    return gaps


def fine_exposure_calculator(db: Session, current_date: date = None) -> dict:
    """
    Calculates fine exposure based on regional mandates:
    - Dubai (DHA): AED 500/month per uncovered employee
    - Abu Dhabi (DoH): AED 500/month per uncovered individual (employee + dependants)
    """
    if current_date is None:
        current_date = date.today()
        
    active_employees = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()
    dubai_exposure = 0.0
    abudhabi_exposure = 0.0
    
    for emp in active_employees:
        emirate = get_employee_emirate(emp, db)
        policies = db.query(DBInsurancePolicy).filter(DBInsurancePolicy.employee_id == emp.id).all()
        
        active_policy = None
        most_recent_expired_policy = None
        
        for p in policies:
            update_policy_status(p, current_date)
            is_valid = False
            if p.status in ["ACTIVE", "EXPIRING_30_DAYS", "EXPIRING_7_DAYS"]:
                is_valid = True
            elif p.status == "GRACE_PERIOD":
                days_past = (current_date - p.coverage_end_date).days
                if days_past <= 30:
                    is_valid = True
            
            if is_valid:
                active_policy = p
                break
            elif p.status == "EXPIRED" or (p.status == "GRACE_PERIOD" and (current_date - p.coverage_end_date).days > 30):
                if not most_recent_expired_policy or p.coverage_end_date > most_recent_expired_policy.coverage_end_date:
                    most_recent_expired_policy = p
                    
        uncovered_months = 0
        if not active_policy:
            if most_recent_expired_policy:
                days_uncovered = (current_date - most_recent_expired_policy.coverage_end_date).days
                if emirate == "dubai" and most_recent_expired_policy.status == "GRACE_PERIOD" and days_uncovered <= 30:
                    days_uncovered = 0
                
                if days_uncovered > 0:
                    uncovered_months = (days_uncovered // 30) + (1 if days_uncovered % 30 != 0 else 0)
            else:
                # Hired > 30 days check
                days_since_hire = (current_date - emp.hire_date).days
                if days_since_hire > 30:
                    days_uncovered = days_since_hire - 30
                    uncovered_months = (days_uncovered // 30) + (1 if days_uncovered % 30 != 0 else 0)
                    
        if emirate == "dubai":
            if uncovered_months > 0:
                dubai_exposure += uncovered_months * 500.0
        elif emirate == "abu_dhabi":
            if uncovered_months > 0:
                abudhabi_exposure += uncovered_months * 500.0
                
            dependants = emp.dependants or []
            for dep in dependants:
                dep_uncovered_months = 0
                if not active_policy:
                    dep_uncovered_months = uncovered_months
                else:
                    if not active_policy.covers_dependants:
                        # Dependant is uncovered since the start date of the policy
                        days_uncovered = (current_date - active_policy.coverage_start_date).days
                        if days_uncovered > 0:
                            dep_uncovered_months = (days_uncovered // 30) + (1 if days_uncovered % 30 != 0 else 0)
                    else:
                        covered_deps = active_policy.dependants_covered or []
                        matched_dep = None
                        for cd in covered_deps:
                            if cd.get("name") == dep.get("name"):
                                matched_dep = cd
                                break
                        
                        if not matched_dep:
                            days_uncovered = (current_date - active_policy.coverage_start_date).days
                            if days_uncovered > 0:
                                dep_uncovered_months = (days_uncovered // 30) + (1 if days_uncovered % 30 != 0 else 0)
                        else:
                            cov_end_str = matched_dep.get("coverage_end")
                            if cov_end_str:
                                cov_end = date.fromisoformat(cov_end_str)
                                if current_date > cov_end:
                                    days_uncovered = (current_date - cov_end).days
                                    dep_uncovered_months = (days_uncovered // 30) + (1 if days_uncovered % 30 != 0 else 0)
                                    
                if dep_uncovered_months > 0:
                    abudhabi_exposure += dep_uncovered_months * 500.0
                    
    return {
        "dubai_exposure_aed": dubai_exposure,
        "abudhabi_exposure_aed": abudhabi_exposure,
        "total_aed": dubai_exposure + abudhabi_exposure
    }


def new_employee_coverage_check(db: Session, current_date: date = None) -> list:
    """
    Checks active employees who have been hired >30 days ago but still lack an active policy.
    """
    if current_date is None:
        current_date = date.today()
        
    active_employees = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()
    non_compliant = []
    
    for emp in active_employees:
        days_since_hire = (current_date - emp.hire_date).days
        if days_since_hire > 30:
            policies = db.query(DBInsurancePolicy).filter(DBInsurancePolicy.employee_id == emp.id).all()
            has_active = False
            for p in policies:
                update_policy_status(p, current_date)
                if p.status in ["ACTIVE", "EXPIRING_30_DAYS", "EXPIRING_7_DAYS"]:
                    has_active = True
                    break
                elif p.status == "GRACE_PERIOD":
                    days_past = (current_date - p.coverage_end_date).days
                    if days_past <= 30:
                        has_active = True
                        break
            if not has_active:
                non_compliant.append({
                    "employee_id": emp.id,
                    "employee_name": emp.full_name_en,
                    "hire_date": emp.hire_date.isoformat(),
                    "days_since_hire": days_since_hire
                })
    return non_compliant
