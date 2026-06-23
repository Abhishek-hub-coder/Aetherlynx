import re
from datetime import date, datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from wps_backend.models import (
    DBWPSPayrollRun, DBWPSPayrollLine, DBEmployee, 
    WPSValidationError, WPSErrorCode, ErrorSeverity, 
    EmploymentStatus
)
from wps_backend.sif_generator import APPROVED_BANK_CODES

UAE_IBAN_REGEX = re.compile(r"^AE[0-9]{21}$", re.IGNORECASE)

def validate_payroll_run(run_id: str, db: Session, today: date = None) -> list[WPSValidationError]:
    """
    Executes the 12 statutory and structural validations against a WPS payroll run.
    """
    if today is None:
        today = date.today()

    run = db.query(DBWPSPayrollRun).filter(DBWPSPayrollRun.id == run_id).first()
    if not run:
        raise ValueError("Payroll run not found")

    lines = db.query(DBWPSPayrollLine).filter(DBWPSPayrollLine.run_id == run_id).all()
    
    # Parse run_month (format YYYY-MM)
    year, month = map(int, run.run_month.split("-"))
    run_month_start = date(year, month, 1)
    
    # Map for duplicate tracking
    labour_card_counts = {}
    for line in lines:
        emp = db.query(DBEmployee).filter(DBEmployee.id == line.employee_id).first()
        if emp and emp.mohre_labour_card_number:
            labour_card_counts[emp.mohre_labour_card_number] = labour_card_counts.get(emp.mohre_labour_card_number, 0) + 1

    validation_errors = []

    # Check 9: LATE_SUBMISSION_RISK (checked at the run level relative to target run month)
    # Submission target is the 10th of the following month (e.g. June run due by July 10th)
    # WARNING if after the 7th of following month; BLOCKING if after 9th.
    if month == 12:
        next_month_start = date(year + 1, 1, 1)
    else:
        next_month_start = date(year, month + 1, 1)

    deadline_day_7 = date(next_month_start.year, next_month_start.month, 7)
    deadline_day_9 = date(next_month_start.year, next_month_start.month, 9)

    if today > deadline_day_9:
        validation_errors.append(WPSValidationError(
            error_code=WPSErrorCode.LATE_SUBMISSION_RISK,
            severity=ErrorSeverity.BLOCKING,
            field_name="submitted_at",
            current_value=str(today),
            required_value=f"<= {deadline_day_9}",
            description_en="Submission is critical late risk (overdue date approaching deadline).",
            description_ar="مخاطر تقديم متأخرة للغاية (تجاوزت مهلة التقديم).",
            suggested_fix="Submit payroll run immediately to avoid MOHRE blockades."
        ))
    elif today > deadline_day_7:
        validation_errors.append(WPSValidationError(
            error_code=WPSErrorCode.LATE_SUBMISSION_RISK,
            severity=ErrorSeverity.WARNING,
            field_name="submitted_at",
            current_value=str(today),
            required_value=f"<= {deadline_day_7}",
            description_en="Submission is late warning risk. 3 days remaining until penalty gates open.",
            description_ar="تحذير تقديم متأخر. متبقي ٣ أيام على إغلاق البوابة.",
            suggested_fix="Process and dispatch bank SIF files before the 10th."
        ))

    # Line Level Checks
    for line in lines:
        emp = db.query(DBEmployee).filter(DBEmployee.id == line.employee_id).first()
        if not emp:
            continue
        
        transfer_amt = Decimal(line.transfer_amount_aed)
        contracted_amt = Decimal(emp.total_contracted_salary_aed)

        # Check 1 & 8: SALARY_BELOW_CONTRACT / PARTIAL_SALARY
        if transfer_amt < contracted_amt:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.SALARY_BELOW_CONTRACT,
                severity=ErrorSeverity.BLOCKING,
                field_name="transfer_amount_aed",
                current_value=f"{transfer_amt:.2f}",
                required_value=f"{contracted_amt:.2f}",
                description_en="Transfer amount is below the total contracted salary.",
                description_ar="قيمة التحويل أقل من الراتب التعاقدي الإجمالي.",
                suggested_fix="Adjust payroll line transfer amount to match employee contract CTC."
            ))
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.PARTIAL_SALARY,
                severity=ErrorSeverity.BLOCKING,
                field_name="transfer_amount_aed",
                current_value=f"{transfer_amt:.2f}",
                required_value=f"{contracted_amt:.2f}",
                description_en="Partial salary transfer detected without registered compliance exemptions.",
                description_ar="تم كشف تحويل جزئي للراتب دون تسجيل استثناءات معتمدة.",
                suggested_fix="Pay full contracted wages or file legal deduction code."
            ))

        # Check 2: VISA_EXPIRED
        # Also check if they have an expired DBEmployeeDocument in DB for visa tracker
        from wps_backend.visa_tracker_models import DBEmployeeDocument
        expired_db_visa = db.query(DBEmployeeDocument).filter(
            DBEmployeeDocument.employee_id == emp.id,
            DBEmployeeDocument.document_type == "visa",
            DBEmployeeDocument.expiry_date < line.payment_date
        ).first()

        if emp.visa_expiry < line.payment_date or expired_db_visa:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.VISA_EXPIRED,
                severity=ErrorSeverity.BLOCKING,
                field_name="visa_expiry",
                current_value=str(emp.visa_expiry),
                required_value=f">= {line.payment_date}",
                description_en="Employee visa has expired. Active wage transfers blocked.",
                description_ar="تأشيرة الموظف منتهية الصلاحية. تم حظر التحويل المالي.",
                suggested_fix="Renew employee residency visa and update passport details."
            ))


        # Check 3: LABOUR_CARD_EXPIRED
        if emp.labour_card_expiry < line.payment_date:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.LABOUR_CARD_EXPIRED,
                severity=ErrorSeverity.BLOCKING,
                field_name="labour_card_expiry",
                current_value=str(emp.labour_card_expiry),
                required_value=f">= {line.payment_date}",
                description_en="Employee MOHRE Labour Card has expired.",
                description_ar="بطاقة العمل الخاصة بالوزارة منتهية الصلاحية.",
                suggested_fix="Submit labor card renewal application to MOHRE portal."
            ))

        # Check 4: EMPLOYEE_TERMINATED
        if emp.employment_status == EmploymentStatus.TERMINATED:
            term_date = emp.termination_date or line.payment_date
            if term_date < run_month_start:
                validation_errors.append(WPSValidationError(
                    employee_id=emp.id,
                    error_code=WPSErrorCode.EMPLOYEE_TERMINATED,
                    severity=ErrorSeverity.BLOCKING,
                    field_name="employment_status",
                    current_value=emp.employment_status.value,
                    required_value="ACTIVE",
                    description_en="Terminated employee cannot be paid in payroll run after termination month.",
                    description_ar="لا يمكن دفع رواتب الموظفين المنتهية خدماتهم بعد شهر إنهاء الخدمة.",
                    suggested_fix="Remove terminated employee from active payroll lines."
                ))

        # Check 5: INVALID_BANK_CODE
        if emp.bank_code not in APPROVED_BANK_CODES:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.INVALID_BANK_CODE,
                severity=ErrorSeverity.BLOCKING,
                field_name="bank_code",
                current_value=emp.bank_code,
                required_value="One of approved MOHRE bank codes",
                description_en="Bank code is not in the approved UAE MOHRE bank list.",
                description_ar="رمز البنك غير مدرج في قائمة المصارف المعتمدة لدى الوزارة.",
                suggested_fix="Update employee bank code mapping to an active UAE financial institution."
            ))

        # Check 6: INVALID_IBAN_FORMAT
        cleaned_iban = emp.iban.replace(" ", "")
        if not UAE_IBAN_REGEX.match(cleaned_iban):
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.INVALID_IBAN_FORMAT,
                severity=ErrorSeverity.BLOCKING,
                field_name="iban",
                current_value=emp.iban,
                required_value="AE + 21 Digits",
                description_en="Invalid UAE IBAN format.",
                description_ar="صيغة رقم الآيبان غير صالحة لدولة الإمارات.",
                suggested_fix="Verify and re-enter bank account IBAN routing digits."
            ))

        # Check 7: DUPLICATE_EMPLOYEE
        if emp.mohre_labour_card_number and labour_card_counts.get(emp.mohre_labour_card_number, 0) > 1:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.DUPLICATE_EMPLOYEE,
                severity=ErrorSeverity.BLOCKING,
                field_name="mohre_labour_card_number",
                current_value=emp.mohre_labour_card_number,
                required_value="Unique labour card record",
                description_en="Duplicate MOHRE Labour Card number found in payroll lines.",
                description_ar="تم تكرار بطاقة العمل للموظف في سجلات الدفع المالي.",
                suggested_fix="Remove duplicate entry from payroll lines."
            ))

        # Check 10: VISA_EXPIRING_SOON
        days_to_expiry = (emp.visa_expiry - line.payment_date).days
        if 0 <= days_to_expiry <= 30:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.VISA_EXPIRING_SOON,
                severity=ErrorSeverity.WARNING,
                field_name="visa_expiry",
                current_value=str(emp.visa_expiry),
                required_value=f"> {line.payment_date} + 30 days",
                description_en="Employee visa is expiring within 30 days.",
                description_ar="تأشيرة الموظف تنتهي خلال أقل من ٣٠ يوماً.",
                suggested_fix="Initiate residency visa renewal processes immediately."
            ))

        # Check 11: SALARY_INCREASE_UNRECORDED
        if transfer_amt > (contracted_amt * Decimal("1.5")):
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.SALARY_INCREASE_UNRECORDED,
                severity=ErrorSeverity.WARNING,
                field_name="transfer_amount_aed",
                current_value=f"{transfer_amt:.2f}",
                required_value=f"<= {(contracted_amt * Decimal('1.5')):.2f}",
                description_en="Transfer amount exceeds contracted salary by >50%. Verify unrecorded raise.",
                description_ar="قيمة التحويل تتجاوز الراتب التعاقدي بأكثر من ٥٠٪. يرجى مراجعة الزيادة غير المسجلة.",
                suggested_fix="Confirm bonus or submit contract revision to MOHRE portal."
            ))

        # Check 12: NEW_EMPLOYEE_MISSING_MOHRE
        days_hired = (line.payment_date - emp.hire_date).days
        if days_hired < 30 and not emp.mohre_labour_card_number:
            validation_errors.append(WPSValidationError(
                employee_id=emp.id,
                error_code=WPSErrorCode.NEW_EMPLOYEE_MISSING_MOHRE,
                severity=ErrorSeverity.WARNING,
                field_name="mohre_labour_card_number",
                current_value="Null",
                required_value="Valid MOHRE Card Number",
                description_en="New employee is missing labour card number in files.",
                description_ar="موظف جديد يفتقد رقم بطاقة العمل بالملف.",
                suggested_fix="Input labor card number once issued by MOHRE."
            ))

    return validation_errors
