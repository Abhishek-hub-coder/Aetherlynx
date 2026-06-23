import io
import logging
import calendar
from dataclasses import dataclass
from decimal import Decimal
from datetime import date, datetime
from sqlalchemy.orm import Session
from sqlalchemy import func
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side

from wps_backend.models import DBEmployee, DBGratuityAccrual, EmploymentStatus

logger = logging.getLogger("gratuity_engine")

@dataclass
class GratuityResult:
    employee_id: str
    employee_name: str
    jurisdiction: str
    hire_date: date
    termination_date: date
    years_of_service: Decimal
    last_basic_salary_aed: Decimal
    gratuity_years_1_to_5_aed: Decimal
    gratuity_years_5_plus_aed: Decimal
    gross_gratuity_aed: Decimal
    resignation_reduction_percentage: Decimal
    net_gratuity_aed: Decimal
    is_capped: bool
    cap_amount_aed: Decimal
    jurisdiction_applied: str
    law_reference: str
    calculation_breakdown: str

def get_employee_jurisdiction(employee) -> str:
    """Determine jurisdiction based on department or job_title."""
    dept = getattr(employee, "department", "").lower()
    title = getattr(employee, "job_title_en", "").lower()
    if "difc" in dept or "difc" in title:
        return "difc"
    if "adgm" in dept or "adgm" in title:
        return "adgm"
    return "mainland"

def calculate_gratuity_payout(employee, termination_date: date, termination_type: str, jurisdiction: str = None) -> GratuityResult:
    """Calculates legal gratuity payout incorporating all UAE rules."""
    emp_id = getattr(employee, "id", "unknown")
    emp_name = getattr(employee, "full_name_en", "Unknown")
    hire_date = getattr(employee, "hire_date", None)
    basic_salary = Decimal(getattr(employee, "basic_salary_aed", 0))
    
    if jurisdiction is None:
        jurisdiction = get_employee_jurisdiction(employee)
        
    law_references = {
        "mainland": "UAE Federal Decree-Law No. 33 of 2021, Article 51",
        "difc": "DIFC Employment Law No. 2 of 2019, Section 66",
        "adgm": "ADGM Employment Regulations 2019, Section 55"
    }
    ref = law_references.get(jurisdiction, "Unknown Law")
    
    if not hire_date or termination_date < hire_date or basic_salary <= 0:
        return GratuityResult(
            employee_id=emp_id,
            employee_name=emp_name,
            jurisdiction=jurisdiction,
            hire_date=hire_date or date.today(),
            termination_date=termination_date,
            years_of_service=Decimal("0.00"),
            last_basic_salary_aed=basic_salary,
            gratuity_years_1_to_5_aed=Decimal("0.00"),
            gratuity_years_5_plus_aed=Decimal("0.00"),
            gross_gratuity_aed=Decimal("0.00"),
            resignation_reduction_percentage=Decimal("0.00"),
            net_gratuity_aed=Decimal("0.00"),
            is_capped=False,
            cap_amount_aed=Decimal("0.00"),
            jurisdiction_applied=jurisdiction,
            law_reference=ref,
            calculation_breakdown="Invalid input parameters or basic salary is zero."
        )
        
    days_of_service = (termination_date - hire_date).days
    years_of_service = round(Decimal(days_of_service) / Decimal("365.0"), 2)
    
    # 1. Eligibility Check (Requires at least 1 year service)
    if years_of_service < Decimal("1.00"):
        return GratuityResult(
            employee_id=emp_id,
            employee_name=emp_name,
            jurisdiction=jurisdiction,
            hire_date=hire_date,
            termination_date=termination_date,
            years_of_service=years_of_service,
            last_basic_salary_aed=basic_salary,
            gratuity_years_1_to_5_aed=Decimal("0.00"),
            gratuity_years_5_plus_aed=Decimal("0.00"),
            gross_gratuity_aed=Decimal("0.00"),
            resignation_reduction_percentage=Decimal("0.00"),
            net_gratuity_aed=Decimal("0.00"),
            is_capped=False,
            cap_amount_aed=Decimal("0.00"),
            jurisdiction_applied=jurisdiction,
            law_reference=ref,
            calculation_breakdown=f"Continuous service is {days_of_service} days ({years_of_service} years), which is less than the 1-year eligibility threshold. Gratuity: AED 0.00."
        )
        
    daily_rate = basic_salary / Decimal("30")
    gratuity_years_1_to_5_aed = Decimal("0.00")
    gratuity_years_5_plus_aed = Decimal("0.00")
    
    # Calculate service breakdown
    y1 = min(years_of_service, Decimal("5.00"))
    y2 = max(Decimal("0.00"), years_of_service - Decimal("5.00"))
    
    if jurisdiction == "adgm":
        # ADGM: 21 days for all years
        gratuity_years_1_to_5_aed = years_of_service * Decimal("21") * daily_rate
        gratuity_years_5_plus_aed = Decimal("0.00")
    else: # mainland or difc
        gratuity_years_1_to_5_aed = y1 * Decimal("21") * daily_rate
        gratuity_years_5_plus_aed = y2 * Decimal("30") * daily_rate
        
    gross_gratuity = gratuity_years_1_to_5_aed + gratuity_years_5_plus_aed
    
    # Cap Application (Mainland Only: max 2 years basic salary)
    is_capped = False
    cap_amount = Decimal("0.00")
    if jurisdiction == "mainland":
        cap_amount = basic_salary * Decimal("24")
        if gross_gratuity > cap_amount:
            is_capped = True
            gross_gratuity = cap_amount
            
    # Resignation Reduction
    reduction = Decimal("0.00")
    payout_multiplier = Decimal("1.00")
    
    if termination_type == "resignation":
        if jurisdiction == "mainland":
            if Decimal("1.00") <= years_of_service < Decimal("3.00"):
                reduction = Decimal("66.70")
                payout_multiplier = Decimal("0.333")
            elif Decimal("3.00") <= years_of_service < Decimal("5.00"):
                reduction = Decimal("33.30")
                payout_multiplier = Decimal("0.667")
            else: # 5+ years
                reduction = Decimal("0.00")
                payout_multiplier = Decimal("1.00")
        else: # DIFC or ADGM
            reduction = Decimal("0.00")
            payout_multiplier = Decimal("1.00")
    elif termination_type == "termination_for_cause":
        # Terminated for cause (Article 44): 0% gratuity
        reduction = Decimal("100.00")
        payout_multiplier = Decimal("0.00")
        
    net_gratuity = gross_gratuity * payout_multiplier
    
    # Format the breakdown
    breakdown = (
        f"Jurisdiction Applied: {jurisdiction.upper()}\n"
        f"Service Period: {hire_date} to {termination_date} ({years_of_service} years)\n"
        f"Last Basic Salary: AED {basic_salary:,.2f} (Daily rate: AED {daily_rate:,.2f})\n"
        f"Gratuity Calculation:\n"
        f"- Years 1-5: {y1} years @ 21 days/year = AED {gratuity_years_1_to_5_aed:,.2f}\n"
    )
    if jurisdiction != "adgm":
        breakdown += f"- Years 5+: {y2} years @ 30 days/year = AED {gratuity_years_5_plus_aed:,.2f}\n"
    breakdown += f"Gross Gratuity: AED {gross_gratuity:,.2f}\n"
    
    if jurisdiction == "mainland":
        breakdown += f"Capped: {'Yes' if is_capped else 'No'} (Cap Limit: AED {cap_amount:,.2f})\n"
        breakdown += f"Termination Type: {termination_type.replace('_', ' ').title()}\n"
        breakdown += f"Resignation Reduction: {reduction}%\n"
        
    breakdown += f"Net Gratuity Payable: AED {net_gratuity:,.2f}"
    
    return GratuityResult(
        employee_id=emp_id,
        employee_name=emp_name,
        jurisdiction=jurisdiction,
        hire_date=hire_date,
        termination_date=termination_date,
        years_of_service=years_of_service,
        last_basic_salary_aed=basic_salary,
        gratuity_years_1_to_5_aed=round(gratuity_years_1_to_5_aed, 2),
        gratuity_years_5_plus_aed=round(gratuity_years_5_plus_aed, 2),
        gross_gratuity_aed=round(gross_gratuity, 2),
        resignation_reduction_percentage=reduction,
        net_gratuity_aed=round(net_gratuity, 2),
        is_capped=is_capped,
        cap_amount_aed=round(cap_amount, 2),
        jurisdiction_applied=jurisdiction,
        law_reference=ref,
        calculation_breakdown=breakdown
    )

def calculate_monthly_accrual(employee, as_of_date: date, jurisdiction: str = None) -> Decimal:
    """Calculates prorated monthly accrual for accounting provisions."""
    return GratuityCalculator.calculate_monthly_accrual(employee, as_of_date, jurisdiction)

class GratuityCalculator:
    @staticmethod
    def calculate(employee, termination_date: date, termination_type: str, jurisdiction: str = None) -> GratuityResult:
        return calculate_gratuity_payout(employee, termination_date, termination_type, jurisdiction)

    @staticmethod
    def calculate_monthly_accrual(employee, as_of_date: date, jurisdiction: str = None) -> Decimal:
        basic_salary = Decimal(getattr(employee, "basic_salary_aed", 0))
        if basic_salary <= 0:
            return Decimal("0.00")
            
        hire_date = getattr(employee, "hire_date", None)
        if not hire_date or as_of_date < hire_date:
            return Decimal("0.00")
            
        if jurisdiction is None:
            jurisdiction = get_employee_jurisdiction(employee)
            
        # Prorated accrual from day 1 for accounting provisions
        y = Decimal((as_of_date - hire_date).days) / Decimal("365.0")
        daily_rate = basic_salary / Decimal("30")
        
        if jurisdiction == "adgm":
            accrued_days = y * Decimal("21")
        else:
            y1 = min(y, Decimal("5.0"))
            y2 = max(Decimal("0.0"), y - Decimal("5.0"))
            accrued_days = (y1 * Decimal("21")) + (y2 * Decimal("30"))
            
        accrued_amount = accrued_days * daily_rate
        
        # Cap applies only to mainland
        if jurisdiction == "mainland":
            cap_limit = basic_salary * Decimal("24")
            if accrued_amount > cap_limit:
                accrued_amount = cap_limit
                
        return round(accrued_amount, 2)

    @staticmethod
    def calculate_company_total_liability(db: Session, company_id: str, as_of_date: date):
        employees = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()
        
        total_provision_required = Decimal("0.00")
        total_accrued = Decimal("0.00")
        
        for emp in employees:
            jurisdiction = get_employee_jurisdiction(emp)
            
            payout = calculate_gratuity_payout(emp, as_of_date, "employer_termination", jurisdiction)
            total_provision_required += payout.net_gratuity_aed
            
            # Fetch saved accrual from database
            accrual_rec = db.query(DBGratuityAccrual).filter(
                DBGratuityAccrual.employee_id == emp.id,
                DBGratuityAccrual.accrual_date == as_of_date
            ).first()
            
            if accrual_rec:
                total_accrued += Decimal(accrual_rec.accrued_amount_aed)
            else:
                total_accrued += GratuityCalculator.calculate_monthly_accrual(emp, as_of_date, jurisdiction)
                
        gap = total_provision_required - total_accrued
        
        from pydantic import BaseModel
        class CompanyLiabilityResponse(BaseModel):
            total_provision_required: Decimal
            total_accrued: Decimal
            gap: Decimal
            
        return CompanyLiabilityResponse(
            total_provision_required=round(total_provision_required, 2),
            total_accrued=round(total_accrued, 2),
            gap=round(gap, 2)
        )

# --- CFO Alert Scanning & Notification Trigger ---
def check_gratuity_cfo_alerts(db: Session, current_total_accrued: Decimal, as_of_date: date):
    """Checks total liability and MoM growth, triggers CFO email alerts."""
    # 1. Alert if total liability exceeds AED 500,000
    if current_total_accrued > Decimal("500000.00"):
        msg = f"CFO ALERT: Total accrued gratuity liability exceeds AED 500,000. Current total: AED {current_total_accrued:,.2f}."
        from wps_backend.alert_scheduler import send_email_alert
        send_email_alert("cfo@aetherlynx.com", "Compliance Alert: Gratuity Liability Threshold Exceeded", msg)
        logger.warning(msg)
        
    # 2. Alert if increases > 10% MoM
    if as_of_date.month == 1:
        prev_year = as_of_date.year - 1
        prev_month = 12
    else:
        prev_year = as_of_date.year
        prev_month = as_of_date.month - 1
        
    # Query previous month's total accrued in a database-agnostic way (SQLite + Postgres safe)
    start_date = date(prev_year, prev_month, 1)
    last_day = calendar.monthrange(prev_year, prev_month)[1]
    end_date = date(prev_year, prev_month, last_day)
    
    prev_total_res = db.query(func.sum(DBGratuityAccrual.accrued_amount_aed)).filter(
        DBGratuityAccrual.accrual_date >= start_date,
        DBGratuityAccrual.accrual_date <= end_date
    ).scalar()
    
    if prev_total_res is not None:
        prev_total = Decimal(prev_total_res)
        if prev_total > 0:
            increase_pct = (current_total_accrued - prev_total) / prev_total
            if increase_pct > Decimal("0.10"):
                msg = f"CFO ALERT: Total accrued gratuity liability increased by {increase_pct * 100:.2f}% MoM. Previous: AED {prev_total:,.2f}, Current: AED {current_total_accrued:,.2f}."
                from wps_backend.alert_scheduler import send_email_alert
                send_email_alert("cfo@aetherlynx.com", "Compliance Alert: Gratuity Liability MoM Increase > 10%", msg)
                logger.warning(msg)

def run_monthly_gratuity_accrual(db: Session, as_of_date: date):
    """Executes month-end accrual processing for all employees."""
    employees = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()
    
    total_accrued = Decimal("0.00")
    for emp in employees:
        jurisdiction = get_employee_jurisdiction(emp)
        accrued_amount = GratuityCalculator.calculate_monthly_accrual(emp, as_of_date, jurisdiction)
        total_accrued += accrued_amount
        
        # Insert or update month-end accrual record
        existing = db.query(DBGratuityAccrual).filter(
            DBGratuityAccrual.employee_id == emp.id,
            DBGratuityAccrual.accrual_date == as_of_date
        ).first()
        
        if existing:
            existing.accrued_amount_aed = accrued_amount
            existing.jurisdiction = jurisdiction
        else:
            accrual_record = DBGratuityAccrual(
                employee_id=emp.id,
                accrual_date=as_of_date,
                accrued_amount_aed=accrued_amount,
                jurisdiction=jurisdiction
            )
            db.add(accrual_record)
            
    db.commit()
    check_gratuity_cfo_alerts(db, total_accrued, as_of_date)
    return total_accrued

def export_gratuity_report(db: Session, as_of_date: date) -> io.BytesIO:
    """Exports structured gratuity provision report as formatted Excel Workbook."""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"Gratuity Report"
    
    # Headers Setup
    headers = [
        "Employee ID", "Labour Card No", "Employee Name", "Jurisdiction",
        "Hire Date", "Years of Service", "Basic Salary (AED)",
        "Provision Required (AED)", "Accrued Amount (AED)", "Gap (AED)"
    ]
    
    ws.append(["End-of-Service Gratuity (EOSG) Provision Report"])
    ws.append([f"As of Date: {as_of_date.strftime('%d %B %Y')}"])
    ws.append([]) # Gap row
    ws.append(headers)
    
    employees = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()
    
    # Excel styling sheets
    title_font = Font(name="Arial", size=16, bold=True, color="1F497D")
    header_font = Font(name="Arial", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="1F497D", end_color="1F497D", fill_type="solid")
    center_align = Alignment(horizontal="center", vertical="center")
    right_align = Alignment(horizontal="right", vertical="center")
    
    ws["A1"].font = title_font
    
    # Apply headers styling
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=4, column=col_idx)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = center_align
        
    row_num = 5
    total_prov = Decimal("0.00")
    total_acc = Decimal("0.00")
    total_gap = Decimal("0.00")
    
    for emp in employees:
        jurisdiction = get_employee_jurisdiction(emp)
        payout = calculate_gratuity_payout(emp, as_of_date, "employer_termination", jurisdiction)
        accrued = GratuityCalculator.calculate_monthly_accrual(emp, as_of_date, jurisdiction)
        gap = payout.net_gratuity_aed - accrued
        
        row_data = [
            emp.id,
            emp.mohre_labour_card_number or "N/A",
            emp.full_name_en,
            jurisdiction.upper(),
            emp.hire_date.strftime("%Y-%m-%d"),
            float(payout.years_of_service),
            float(emp.basic_salary_aed),
            float(payout.net_gratuity_aed),
            float(accrued),
            float(gap)
        ]
        ws.append(row_data)
        
        # Style row data
        ws.cell(row=row_num, column=1).alignment = center_align
        ws.cell(row=row_num, column=2).alignment = center_align
        ws.cell(row=row_num, column=4).alignment = center_align
        ws.cell(row=row_num, column=5).alignment = center_align
        ws.cell(row=row_num, column=6).alignment = right_align
        ws.cell(row=row_num, column=7).alignment = right_align
        ws.cell(row=row_num, column=8).alignment = right_align
        ws.cell(row=row_num, column=9).alignment = right_align
        ws.cell(row=row_num, column=10).alignment = right_align
        
        ws.cell(row=row_num, column=6).number_format = '0.00'
        ws.cell(row=row_num, column=7).number_format = '#,##0.00'
        ws.cell(row=row_num, column=8).number_format = '#,##0.00'
        ws.cell(row=row_num, column=9).number_format = '#,##0.00'
        ws.cell(row=row_num, column=10).number_format = '#,##0.00'
        
        total_prov += payout.net_gratuity_aed
        total_acc += accrued
        total_gap += gap
        row_num += 1
        
    # Totals summary row
    ws.append([
        "TOTAL", "", "", "", "", "", "",
        float(total_prov), float(total_acc), float(total_gap)
    ])
    total_row = row_num
    ws.cell(row=total_row, column=1).font = Font(name="Arial", size=11, bold=True)
    ws.cell(row=total_row, column=8).font = Font(name="Arial", size=11, bold=True)
    ws.cell(row=total_row, column=9).font = Font(name="Arial", size=11, bold=True)
    ws.cell(row=total_row, column=10).font = Font(name="Arial", size=11, bold=True)
    
    ws.cell(row=total_row, column=8).number_format = '#,##0.00'
    ws.cell(row=total_row, column=9).number_format = '#,##0.00'
    ws.cell(row=total_row, column=10).number_format = '#,##0.00'
    
    # Align totals
    ws.cell(row=total_row, column=8).alignment = right_align
    ws.cell(row=total_row, column=9).alignment = right_align
    ws.cell(row=total_row, column=10).alignment = right_align
    
    # Auto-adjust column sizes
    for col in ws.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        col_letter = openpyxl.utils.get_column_letter(col[0].column)
        ws.column_dimensions[col_letter].width = max(max_len + 3, 12)
        
    file_stream = io.BytesIO()
    wb.save(file_stream)
    file_stream.seek(0)
    return file_stream
