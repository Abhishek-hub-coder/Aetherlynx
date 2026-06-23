from datetime import date, timedelta
from decimal import Decimal
from typing import Dict, Any, List
from wps_backend.models import DBEmployee

def assess_termination_risk(
    employee: DBEmployee,
    termination_type: str,
    reason: str,
    last_working_date: date,
    outstanding_salary_aed: Decimal,
    gratuity_calculated_aed: Decimal,
    investigation_conducted: bool = False,
    notice_issued: bool = False,
    employee_responded: bool = False,
    passport_returned: bool = False,
    current_date: date = None
) -> Dict[str, Any]:
    """
    Computes risk assessment for employee termination under UAE Labour Law.
    """
    if current_date is None:
        current_date = date.today()

    termination_type_lower = termination_type.lower()
    days_passed = (current_date - last_working_date).days

    # 1. Calculate Notice Pay
    notice_pay_aed = Decimal("0.00")
    if termination_type_lower == "redundancy":
        notice_pay_aed = Decimal(employee.basic_salary_aed)

    # 2. Financial Summary
    estimated_total_cost_aed = gratuity_calculated_aed + outstanding_salary_aed + notice_pay_aed

    # 3. Initialize Risks, Blockers, and Risk Level
    employer_risks = []
    blockers = []
    risk_level = "LOW"
    employee_ban_likely = False

    # A. Employee Ban Likelihood
    if termination_type_lower in ["awol", "termination_for_cause"]:
        employee_ban_likely = True

    # B. Passport Retention Check (Illegal)
    if not passport_returned:
        employer_risks.append({
            "risk": "Illegal Passport Retention",
            "description": "Retaining an employee's passport is illegal under UAE law and exposes the employer to severe penalties.",
            "fine_aed": 20000.0,
            "prevention": "Return the passport to the employee immediately."
        })
        blockers.append("Passport must be returned to employee (illegal to retain)")
        risk_level = "CRITICAL"

    # C. Article 44 (Cause) Procedural Check
    if termination_type_lower == "termination_for_cause":
        if not investigation_conducted or not notice_issued:
            employer_risks.append({
                "risk": "Unprocedural Termination for Cause",
                "description": "Terminating an employee under Article 44 without a documented investigation and written notice of allegations exposes the employer to wrongful dismissal claims.",
                "fine_aed": 20000.0,
                "prevention": "Conduct a formal investigation, issue written notice of allegations, and allow 5 working days for response."
            })
            blockers.append("Prior documented investigation and written notice of allegations are required before termination for cause (Article 44)")
            risk_level = "CRITICAL"

    # D. Late Visa Cancellation Check (>30 days)
    if days_passed > 30:
        overdue_days = days_passed - 30
        fine = overdue_days * 500.0
        employer_risks.append({
            "risk": "Visa Cancellation Overdue",
            "description": f"Residence visa was not cancelled within the 30-day grace period. Overdue by {overdue_days} days.",
            "fine_aed": float(fine),
            "prevention": "Submit the visa cancellation request to GDRFA immediately."
        })
        if risk_level != "CRITICAL":
            risk_level = "HIGH"
    elif days_passed > 25:
        # Warning soon
        if risk_level not in ["CRITICAL", "HIGH"]:
            risk_level = "MEDIUM"

    # E. Final Salary Payment Check (14-day rule)
    if outstanding_salary_aed > 0:
        blockers.append("Outstanding salary must be paid (Article 56)")
        if days_passed > 14:
            employer_risks.append({
                "risk": "Final Salary Payment Overdue",
                "description": "Failure to pay final salary within 14 days of termination violates Article 56.",
                "fine_aed": 5000.0,
                "prevention": "Disburse outstanding salary through WPS immediately."
            })
            if risk_level != "CRITICAL":
                risk_level = "HIGH"
        else:
            if risk_level not in ["CRITICAL", "HIGH"]:
                risk_level = "MEDIUM"

    # F. Gratuity Payment Check (14-day rule)
    if gratuity_calculated_aed > 0:
        blockers.append("End-of-service gratuity must be paid")
        if days_passed > 14:
            employer_risks.append({
                "risk": "Gratuity Payment Overdue",
                "description": "End-of-service gratuity must be paid within 14 days of termination.",
                "fine_aed": 5000.0,
                "prevention": "Disburse accrued gratuity immediately."
            })
            if risk_level != "CRITICAL":
                risk_level = "HIGH"
        else:
            if risk_level not in ["CRITICAL", "HIGH"]:
                risk_level = "MEDIUM"

    # 4. Construct Required Steps Checklist
    required_steps = []

    # Standard steps for ANY termination
    required_steps.append({
        "step_number": 1,
        "action": "Final salary payment within 14 days (Article 56)",
        "deadline_days": 14,
        "responsible_party": "Employer",
        "mohre_form": None
    })
    required_steps.append({
        "step_number": 2,
        "action": "End-of-service gratuity payment on last day or within 14 days",
        "deadline_days": 14,
        "responsible_party": "Employer",
        "mohre_form": None
    })
    required_steps.append({
        "step_number": 3,
        "action": "Visa cancellation application to GDRFA within 30 days",
        "deadline_days": 30,
        "responsible_party": "Employer",
        "mohre_form": "GDRFA Visa Cancellation Request"
    })
    required_steps.append({
        "step_number": 4,
        "action": "Labour card cancellation via MOHRE Tawteen portal",
        "deadline_days": 30,
        "responsible_party": "Employer",
        "mohre_form": "MOHRE Form 6 (Termination Notice)"
    })
    required_steps.append({
        "step_number": 5,
        "action": "Return passport to employee (illegal to retain)",
        "deadline_days": 0,
        "responsible_party": "Employer",
        "mohre_form": None
    })
    required_steps.append({
        "step_number": 6,
        "action": "Issue experience certificate upon request",
        "deadline_days": 14,
        "responsible_party": "Employer",
        "mohre_form": None
    })

    # Additional steps for Article 44
    if termination_type_lower == "termination_for_cause":
        required_steps.append({
            "step_number": 7,
            "action": "Conduct documented investigation before termination",
            "deadline_days": 0,
            "responsible_party": "HR",
            "mohre_form": None
        })
        required_steps.append({
            "step_number": 8,
            "action": "Issue written notice of allegations",
            "deadline_days": 0,
            "responsible_party": "HR",
            "mohre_form": None
        })
        required_steps.append({
            "step_number": 9,
            "action": "Allow employee 5 working days to respond in writing",
            "deadline_days": 5,
            "responsible_party": "Employee",
            "mohre_form": None
        })
        required_steps.append({
            "step_number": 10,
            "action": "Decision must be in writing with reason",
            "deadline_days": 0,
            "responsible_party": "Management",
            "mohre_form": None
        })
        required_steps.append({
            "step_number": 11,
            "action": "MOHRE must be notified within 3 days if criminal act suspected",
            "deadline_days": 3,
            "responsible_party": "HR",
            "mohre_form": None
        })

    # Additional steps for AWOL
    elif termination_type_lower == "awol":
        required_steps.append({
            "step_number": 7,
            "action": "File MOHRE absence report after 7 consecutive days",
            "deadline_days": 7,
            "responsible_party": "Employer",
            "mohre_form": "MOHRE Absence Report (abandonment)"
        })
        required_steps.append({
            "step_number": 8,
            "action": "MOHRE serves notice to employee (WhatsApp + registered post)",
            "deadline_days": 14,
            "responsible_party": "MOHRE",
            "mohre_form": None
        })
        required_steps.append({
            "step_number": 9,
            "action": "After 30 days MOHRE issues termination order",
            "deadline_days": 37,
            "responsible_party": "MOHRE",
            "mohre_form": None
        })
        required_steps.append({
            "step_number": 10,
            "action": "Employer must still pay accrued salary up to absence date",
            "deadline_days": 14,
            "responsible_party": "Employer",
            "mohre_form": None
        })

    return {
        "risk_level": risk_level,
        "employer_risks": employer_risks,
        "employee_ban_likely": employee_ban_likely,
        "required_steps": required_steps,
        "blockers": blockers,
        "estimated_total_cost_aed": float(estimated_total_cost_aed),
        "notice_pay_aed": float(notice_pay_aed)
    }
