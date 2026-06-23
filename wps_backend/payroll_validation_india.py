import logging
from datetime import date
from decimal import Decimal
from sqlalchemy.orm import Session
from wps_backend.models import (
    DBProfessionalTaxSlab,
    DBMinimumWage,
    DBLevySlab,
    DBTDSSlab,
    DBEmployee,
    DBWPSPayrollLine,
    WPSValidationError,
    WPSErrorCode,
    ErrorSeverity,
)

logger = logging.getLogger(__name__)


def auto_placeholder_insert(table_class, state: str, source_note: str, db: Session) -> WPSValidationError:
    """Insert a placeholder row for a missing statutory record.

    Args:
        table_class: The SQLAlchemy model class to insert into.
        state: The Indian state for the record.
        source_note: Human‑readable note describing why this is a placeholder.
        db: SQLAlchemy session.
    Returns:
        A warning‑level ``WPSValidationError`` that can be appended to the
        validation errors list.
    """
    placeholder = table_class(
        state=state,
        salary_from=Decimal('0'),
        salary_to=None,
        amount=Decimal('0'),  # for PT/Levy use same field name
        verified=False,
        source_note=source_note,
    )
    db.add(placeholder)
    db.commit()
    # Emit a Sentry alert – the caller can also send this via existing alert hooks.
    logger.warning("STATUTORY_PLACEHOLDER: %s %s", table_class.__tablename__, state)
    return WPSValidationError(
        error_code=WPSErrorCode.PARTIAL_SALARY,  # generic warning code for placeholder
        severity=ErrorSeverity.WARNING,
        field_name=state,
        description_en=f"Statutory data missing for {state}; placeholder inserted.",
        description_ar=f"بيانات التشريعات مفقودة للولاية {state}؛ تم إدخال عنصر نائب.",
        suggested_fix="Update the statutory table with official source data.",
        # custom attribute to indicate UI should show a banner
        placeholder=True,
        source_note=source_note,
    )


def _get_pt_amount(employee: DBEmployee, db: Session) -> tuple[Decimal, WPSValidationError | None]:
    slab = (
        db.query(DBProfessionalTaxSlab)
        .filter(DBProfessionalTaxSlab.state == employee.state)
        .filter(DBProfessionalTaxSlab.salary_from <= employee.total_contracted_salary_aed)
        .filter(
            (DBProfessionalTaxSlab.salary_to == None) | (DBProfessionalTaxSlab.salary_to >= employee.total_contracted_salary_aed)
        )
        .first()
    )
    if not slab:
        source_note = "Secondary source (ClearTax/Simpliance) – verification pending"
        return Decimal('0'), auto_placeholder_insert(DBProfessionalTaxSlab, employee.state, source_note, db)
    return slab.amount, None


def validate_professional_tax(employee: DBEmployee, line: DBWPSPayrollLine, db: Session, tenant_config: dict) -> list[WPSValidationError]:
    errors = []
    amount, placeholder_err = _get_pt_amount(employee, db)
    if placeholder_err:
        errors.append(placeholder_err)
        return errors
    # February rule handling – tenant_config may contain "pt_february_rule": true
    if tenant_config.get('pt_february_rule') and employee.state in {"Maharashtra", "Karnataka", "Andhra Pradesh", "Telangana"}:
        if line.payment_date.month == 2:
            amount += Decimal('100')
    actual = line.deductions.get('professional_tax', Decimal('0')) if hasattr(line, 'deductions') else Decimal('0')
    if actual != amount:
        errors.append(
            WPSValidationError(
                employee_id=employee.id,
                error_code=WPSErrorCode.PARTIAL_SALARY,
                severity=ErrorSeverity.WARNING,
                field_name='professional_tax',
                current_value=str(actual),
                required_value=str(amount),
                description_en='Professional Tax amount does not match statutory slab.',
                description_ar='مبلغ الضريبة المهنية لا يتطابق مع الشرائح التشريعية.',
                suggested_fix='Adjust deduction to match statutory amount.',
            )
        )
    return errors


def validate_minimum_wage(employee: DBEmployee, line: DBWPSPayrollLine, db: Session) -> list[WPSValidationError]:
    errors = []
    slab = (
        db.query(DBMinimumWage)
        .filter(DBMinimumWage.state == employee.state)
        .filter(DBMinimumWage.salary_from <= employee.total_contracted_salary_aed)
        .filter(
            (DBMinimumWage.salary_to == None) | (DBMinimumWage.salary_to >= employee.total_contracted_salary_aed)
        )
        .first()
    )
    if not slab:
        source_note = "Secondary source (ClearTax/Simpliance) – verification pending"
        errors.append(auto_placeholder_insert(DBMinimumWage, employee.state, source_note, db))
        return errors
    if employee.total_contracted_salary_aed < slab.amount:
        errors.append(
            WPSValidationError(
                employee_id=employee.id,
                error_code=WPSErrorCode.PARTIAL_SALARY,
                severity=ErrorSeverity.WARNING,
                field_name='minimum_wage',
                current_value=str(employee.total_contracted_salary_aed),
                required_value=str(slab.amount),
                description_en='Salary below statutory minimum wage.',
                description_ar='الراتب أقل من الحد الأدنى المسموح به.',
                suggested_fix='Raise salary to meet minimum wage.',
            )
        )
    return errors


def validate_levy(employee: DBEmployee, line: DBWPSPayrollLine, db: Session) -> list[WPSValidationError]:
    errors = []
    slab = (
        db.query(DBLevySlab)
        .filter(DBLevySlab.state == employee.state)
        .filter(DBLevySlab.salary_from <= employee.total_contracted_salary_aed)
        .filter(
            (DBLevySlab.salary_to == None) | (DBLevySlab.salary_to >= employee.total_contracted_salary_aed)
        )
        .first()
    )
    if not slab:
        source_note = "Secondary source (ClearTax/Simpliance) – verification pending"
        errors.append(auto_placeholder_insert(DBLevySlab, employee.state, source_note, db))
        return errors
    actual = line.deductions.get('levy', Decimal('0')) if hasattr(line, 'deductions') else Decimal('0')
    if actual != slab.amount:
        errors.append(
            WPSValidationError(
                employee_id=employee.id,
                error_code=WPSErrorCode.PARTIAL_SALARY,
                severity=ErrorSeverity.WARNING,
                field_name='levy',
                current_value=str(actual),
                required_value=str(slab.amount),
                description_en='Levy amount does not match statutory slab.',
                description_ar='مبلغ الضريبة لا يتطابق مع الشرائح التشريعية.',
                suggested_fix='Adjust deduction to match statutory amount.',
            )
        )
    return errors


def validate_tds_new_regime(employee: DBEmployee, line: DBWPSPayrollLine, db: Session) -> list[WPSValidationError]:
    errors = []
    slab = (
        db.query(DBTDSSlab)
        .filter(DBTDSSlab.state == employee.state)
        .filter(DBTDSSlab.salary_from <= employee.total_contracted_salary_aed)
        .filter(
            (DBTDSSlab.salary_to == None) | (DBTDSSlab.salary_to >= employee.total_contracted_salary_aed)
        )
        .first()
    )
    if not slab:
        source_note = "No statutory TDS data – placeholder inserted."
        errors.append(auto_placeholder_insert(DBTDSSlab, employee.state, source_note, db))
        return errors
    expected = (employee.total_contracted_salary_aed * slab.rate) / Decimal('100')
    actual = line.deductions.get('tds', Decimal('0')) if hasattr(line, 'deductions') else Decimal('0')
    if actual != expected:
        errors.append(
            WPSValidationError(
                employee_id=employee.id,
                error_code=WPSErrorCode.PARTIAL_SALARY,
                severity=ErrorSeverity.WARNING,
                field_name='tds',
                current_value=str(actual),
                required_value=str(expected.quantize(Decimal('0.01'))),
                description_en='TDS amount does not match new‑regime slab.',
                description_ar='مبلغ الضريبة المستقطعة لا يتطابق مع الشريحة الجديدة.',
                suggested_fix='Adjust TDS deduction to match statutory rate.',
            )
        )
    return errors
