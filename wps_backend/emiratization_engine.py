import math
import io
from decimal import Decimal
from datetime import date
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from openpyxl import Workbook
from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from wps_backend.models import DBEmployee, EmploymentStatus
from wps_backend.emiratization_models import (
    JobCategory, DBEmiratiEmployee, DBEmiratiHirePipeline, QuotaBreakdown, EmiratiizationReport
)

# MOHRE Required Percentage Target Mapping
JOB_CATEGORY_TARGETS = {
    JobCategory.ENGINEERING: Decimal("10.0"),
    JobCategory.INFORMATION_TECHNOLOGY: Decimal("10.0"),
    JobCategory.FINANCE_ACCOUNTING: Decimal("10.0"),
    JobCategory.LEGAL: Decimal("10.0"),
    JobCategory.HUMAN_RESOURCES: Decimal("10.0"),
    JobCategory.BANKING_FINANCIAL_SERVICES: Decimal("4.0"),
    JobCategory.TELECOMMUNICATIONS: Decimal("6.0"),
    JobCategory.HEALTHCARE: Decimal("5.0"),
    JobCategory.MANAGEMENT: Decimal("2.0"),
    JobCategory.OPERATIONS: Decimal("2.0"),
    JobCategory.SALES_MARKETING: Decimal("2.0"),
    JobCategory.ADMINISTRATIVE: Decimal("2.0"),
    JobCategory.TECHNICAL_SUPPORT: Decimal("2.0"),
    JobCategory.OTHER: Decimal("2.0")
}

def calculate_emiratization_status(company_id: str, year: int, quarter: int, db: Session) -> EmiratiizationReport:
    """
    Computes Quota percentages, shortfall, and fine exposure.
    Fines: shortfall * AED 6000 * 3 months
    Subsidies: sum of eligible Emiratis nafis_subsidy_monthly_aed * 3 months
    """
    # Define start and end of quarter
    # Quarter 1: Jan 1 - Mar 31
    # Quarter 2: Apr 1 - Jun 30
    # Quarter 3: Jul 1 - Sep 30
    # Quarter 4: Oct 1 - Dec 31
    q_end_months = {1: 3, 2: 6, 3: 9, 4: 12}
    q_end_days = {1: 31, 2: 30, 3: 30, 4: 31}
    
    end_date = date(year, q_end_months[quarter], q_end_days[quarter])
    
    # Get active employees as of quarter end
    active_employees = db.query(DBEmployee).filter(
        DBEmployee.hire_date <= end_date,
        (DBEmployee.termination_date == None) | (DBEmployee.termination_date > end_date)
    ).all()
    
    # Group active employees by JobCategory
    # In DBEmployee model, job titles are raw text. We map them to job category enums.
    # For simplicity, we use job_title_en text to categorize, or default to ADMINISTRATIVE/OTHER.
    category_counts: Dict[JobCategory, int] = {cat: 0 for cat in JobCategory}
    emirati_counts: Dict[JobCategory, int] = {cat: 0 for cat in JobCategory}
    
    # Fetch all registered Emirati employee records
    emirati_records = db.query(DBEmiratiEmployee).all()
    emirati_map = {rec.employee_id: rec for rec in emirati_records}
    
    for emp in active_employees:
        # Determine category
        cat = JobCategory.OTHER
        title = emp.job_title_en.lower()
        if "engineer" in title:
            cat = JobCategory.ENGINEERING
        elif "it" in title or "developer" in title or "software" in title or "tech" in title:
            cat = JobCategory.INFORMATION_TECHNOLOGY
        elif "finance" in title or "account" in title:
            cat = JobCategory.FINANCE_ACCOUNTING
        elif "legal" in title or "law" in title:
            cat = JobCategory.LEGAL
        elif "hr" in title or "human resource" in title:
            cat = JobCategory.HUMAN_RESOURCES
        elif "bank" in title:
            cat = JobCategory.BANKING_FINANCIAL_SERVICES
        elif "telecom" in title:
            cat = JobCategory.TELECOMMUNICATIONS
        elif "health" in title or "doctor" in title or "nurse" in title:
            cat = JobCategory.HEALTHCARE
        elif "manager" in title or "chief" in title:
            cat = JobCategory.MANAGEMENT
        elif "oper" in title:
            cat = JobCategory.OPERATIONS
        elif "sale" in title or "market" in title:
            cat = JobCategory.SALES_MARKETING
        elif "admin" in title or "support" in title:
            cat = JobCategory.ADMINISTRATIVE
            
        # Check if Emirati (is_uae_national or mapped in emirati_employees table)
        is_emirati = False
        if emp.id in emirati_map:
            is_emirati = emirati_map[emp.id].is_uae_national
            # Override category with mapped category if exists
            cat = emirati_map[emp.id].job_category
            
        category_counts[cat] += 1
        if is_emirati:
            emirati_counts[cat] += 1
            
    breakdowns = []
    total_fine = Decimal("0.00")
    total_subsidy = Decimal("0.00")
    total_required = 0
    total_actual = 0
    
    for cat in JobCategory:
        total_in_cat = category_counts[cat]
        emirati_in_cat = emirati_counts[cat]
        required_pct = JOB_CATEGORY_TARGETS[cat]
        
        required_cnt = math.ceil(float(total_in_cat) * float(required_pct) / 100.0)
        shortfall = max(0, required_cnt - emirati_in_cat)
        
        fine = Decimal(shortfall * 6000 * 3)
        
        # Calculate subsidy
        subsidy = Decimal("0.00")
        for emp_id, rec in emirati_map.items():
            if rec.job_category == cat and rec.nafis_subsidy_eligible:
                # Active inside this quarter
                subsidy += Decimal(rec.nafis_subsidy_monthly_aed * 3)
                
        net_cost = fine - subsidy
        status_val = "compliant"
        if shortfall > 0:
            status_val = "non_compliant"
        elif emirati_in_cat == required_cnt and required_cnt > 0:
            status_val = "at_risk" # borderline target compliance
            
        breakdowns.append(QuotaBreakdown(
            job_category=cat,
            total_employees_in_category=total_in_cat,
            emirati_employees_in_category=emirati_in_cat,
            required_percentage=required_pct,
            required_count=required_cnt,
            actual_count=emirati_in_cat,
            shortfall=shortfall,
            fine_exposure_aed=fine,
            subsidy_receivable_aed=subsidy,
            net_compliance_cost_aed=net_cost,
            status=status_val
        ))
        
        total_fine += fine
        total_subsidy += subsidy
        total_required += required_cnt
        total_actual += emirati_in_cat
        
    overall_pct = Decimal("100.0")
    if total_required > 0:
        overall_pct = Decimal(total_actual) / Decimal(total_required) * 100
        
    return EmiratiizationReport(
        company_id=company_id,
        year=year,
        quarter=quarter,
        overall_compliance_percentage=round(overall_pct, 2),
        total_fine_exposure_aed=total_fine,
        total_subsidy_receivable_aed=total_subsidy,
        net_cost_aed=total_fine - total_subsidy,
        categories=breakdowns
    )

def what_if_hire(company_id: str, job_category: JobCategory, count: int, db: Session) -> Dict[str, Any]:
    """Models hiring N additional Emiratis in a target job category, showing quota and fine impact."""
    # Run base calculations for current Q2 2026
    base = calculate_emiratization_status(company_id, 2026, 2, db)
    
    # Copy category breakdowns and update count
    target_breakdown = None
    for cat in base.categories:
        if cat.job_category == job_category:
            target_breakdown = cat
            break
            
    if not target_breakdown:
        return {}
        
    # Model addition
    old_shortfall = target_breakdown.shortfall
    new_emirati_count = target_breakdown.actual_count + count
    new_shortfall = max(0, target_breakdown.required_count - new_emirati_count)
    
    fine_reduction = (old_shortfall - new_shortfall) * 6000 * 3
    new_fine = new_shortfall * 6000 * 3
    
    return {
        "job_category": job_category.value,
        "additional_hires": count,
        "old_shortfall": old_shortfall,
        "new_shortfall": new_shortfall,
        "fine_reduction_aed": float(fine_reduction),
        "new_fine_exposure_aed": float(new_fine)
    }

def generate_nafis_report(company_id: str, year: int, quarter: int, db: Session) -> bytes:
    """Generates official Nafis Excel report with formatting, currency, and RTL columns."""
    wb = Workbook()
    
    # Sheet 1: Summary Dashboard
    ws1 = wb.active
    ws1.title = "Company Summary"
    ws1.views.sheetView[0].showGridLines = True
    
    # Styles
    navy_fill = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
    white_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    bold_font = Font(name="Calibri", size=11, bold=True)
    regular_font = Font(name="Calibri", size=11)
    center_align = Alignment(horizontal="center", vertical="center")
    right_align = Alignment(horizontal="right", vertical="center")
    thin_border = Border(
        left=Side(style='thin', color='D3D3D3'),
        right=Side(style='thin', color='D3D3D3'),
        top=Side(style='thin', color='D3D3D3'),
        bottom=Side(style='thin', color='D3D3D3')
    )
    
    # Calculate totals
    rep = calculate_emiratization_status(company_id, year, quarter, db)
    
    ws1.append(["AetherLynx Emiratization & Nafis Compliance Summary Report"])
    ws1.cell(1, 1).font = Font(name="Calibri", size=14, bold=True, color="1F4E79")
    ws1.append(["Year", year, "Quarter", f"Q{quarter}"])
    ws1.append([])
    
    headers1 = ["Metric", "Value (AED)"]
    ws1.append(headers1)
    for col_idx in range(1, 3):
        cell = ws1.cell(4, col_idx)
        cell.fill = navy_fill
        cell.font = white_font
        cell.alignment = center_align
        
    metrics = [
        ("Overall Compliance Percentage", f"{rep.overall_compliance_percentage:.2f}%"),
        ("Gross Fine Exposure", rep.total_fine_exposure_aed),
        ("Subsidy Receivable", rep.total_subsidy_receivable_aed),
        ("Net Compliance Cost", rep.net_cost_aed)
    ]
    
    for row_idx, (m, val) in enumerate(metrics, start=5):
        ws1.cell(row_idx, 1, m).font = bold_font
        ws1.cell(row_idx, 1).border = thin_border
        
        c_val = ws1.cell(row_idx, 2, val)
        c_val.font = regular_font
        c_val.border = thin_border
        if isinstance(val, (int, float, Decimal)):
            c_val.number_format = '"AED" #,##0.00'
            c_val.alignment = right_align
            
    # Sheet 2: Employee level Breakdown
    ws2 = wb.create_sheet(title="Employee List")
    ws2.views.sheetView[0].showGridLines = True
    
    headers2 = [
        "Serial No", "Employee Name (Arabic)", "Employee Name (English)", 
        "Emirates ID", "Nafis ID", "Job Title (Arabic)", 
        "Job Title (English)", "Department", "Monthly Salary (AED)", 
        "Start Date", "Subsidy Eligible (Y/N)", "Monthly Subsidy Amount"
    ]
    
    ws2.append(headers2)
    for col_idx in range(1, len(headers2) + 1):
        cell = ws2.cell(1, col_idx)
        cell.fill = navy_fill
        cell.font = white_font
        cell.alignment = center_align
        
    # Apply RTL to Arabic columns
    # Arabic Name (col 2), Arabic Job Title (col 6)
    ws2.column_dimensions[get_column_letter(2)].alignment = Alignment(readingOrder=2) # RTL reading order
    ws2.column_dimensions[get_column_letter(6)].alignment = Alignment(readingOrder=2)
    
    # Query Emirati employees
    emirati_employees = db.query(DBEmiratiEmployee).all()
    for idx, em in enumerate(emirati_employees, start=1):
        emp_detail = em.employee
        row = [
            idx,
            emp_detail.full_name_ar,
            emp_detail.full_name_en,
            em.emirates_id,
            em.mohre_nafis_id or "N/A",
            emp_detail.job_title_ar,
            emp_detail.job_title_en,
            emp_detail.department,
            em.salary_aed,
            emp_detail.hire_date.isoformat(),
            "Y" if em.nafis_subsidy_eligible else "N",
            em.nafis_subsidy_monthly_aed
        ]
        ws2.append(row)
        curr_row = ws2.max_row
        for c_idx in range(1, len(row) + 1):
            cell = ws2.cell(curr_row, c_idx)
            cell.font = regular_font
            cell.border = thin_border
            
            # Format salary and subsidy fields
            if c_idx in [9, 12]:
                cell.number_format = '"AED" #,##0.00'
                cell.alignment = right_align
                
    # Sheet 3: Shortfall analyses
    ws3 = wb.create_sheet(title="Shortfall Analysis")
    ws3.views.sheetView[0].showGridLines = True
    
    headers3 = ["Job Category", "Total Headcount", "Emirati Headcount", "Required %", "Required Headcount", "Shortfall", "Quarterly Fine"]
    ws3.append(headers3)
    for col_idx in range(1, len(headers3) + 1):
        cell = ws3.cell(1, col_idx)
        cell.fill = navy_fill
        cell.font = white_font
        cell.alignment = center_align
        
    for cat in rep.categories:
        row = [
            cat.job_category.value.replace("_", " ").title(),
            cat.total_employees_in_category,
            cat.actual_count,
            f"{cat.required_percentage}%",
            cat.required_count,
            cat.shortfall,
            cat.fine_exposure_aed
        ]
        ws3.append(row)
        curr_row = ws3.max_row
        for c_idx in range(1, len(row) + 1):
            cell = ws3.cell(curr_row, c_idx)
            cell.font = regular_font
            cell.border = thin_border
            if c_idx == 7:
                cell.number_format = '"AED" #,##0.00'
                cell.alignment = right_align
                
    # Output file
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output.getvalue()
