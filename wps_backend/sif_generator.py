from decimal import Decimal
from sqlalchemy.orm import Session
from wps_backend.models import DBWPSPayrollRun, DBWPSPayrollLine, DBEmployee, WPSValidationError, WPSErrorCode, ErrorSeverity

# official approved bank list
APPROVED_BANK_CODES = {
    "ENBD": "0260001016", 
    "FAB": "0350001041", 
    "ADCB": "0030002020", 
    "MASHREQ": "0330001012", 
    "DIB": "0240001000", 
    "CBD": "0080001010", 
    "RAKBANK": "0500001029", 
    "HSBC_UAE": "0430001014", 
    "SCB_UAE": "0530001000", 
    "NBQ": "0310001014", 
    "ADIB": "0150001011", 
    "EIB": "0060001012", 
    "SIB": "0570001010", 
    "FABS": "0850001011"
}

def to_fils(amount_aed: Decimal) -> int:
    """Convert AED to Fils accurately without floating point issues."""
    return int(round(amount_aed * 100))

def generate_sif_file(run_id: str, db: Session, employer_code: str = "AETHERLYNX12345") -> tuple[str, list[WPSValidationError]]:
    """
    Generates a UAE SIF (Salary Information File) fixed-width file.
    Format is strict WPS 2.0 layout.
    """
    run = db.query(DBWPSPayrollRun).filter(DBWPSPayrollRun.id == run_id).first()
    if not run:
        raise ValueError("Payroll run not found")

    lines = db.query(DBWPSPayrollLine).filter(DBWPSPayrollLine.run_id == run_id).all()
    
    # 1. Header Line
    # "HDRWPS" (6) + employer_code (14, space-padded) + run_month (6, YYYYMM) + total_records (6, zero-padded) + total_amount_fils (14, zero-padded)
    clean_employer_code = f"{employer_code:<14}"[:14]
    run_month_numeric = run.run_month.replace("-", "") # YYYYMM
    total_records_str = f"{len(lines):06d}"
    
    total_amount_fils = sum(to_fils(Decimal(line.transfer_amount_aed)) for line in lines)
    total_amount_fils_str = f"{total_amount_fils:014d}"
    
    header = f"HDRWPS{clean_employer_code}{run_month_numeric}{total_records_str}{total_amount_fils_str}\r\n"
    
    sif_lines = [header]
    errors = []
    
    # 2. Employee Payment Lines
    for idx, line in enumerate(lines, 1):
        emp = db.query(DBEmployee).filter(DBEmployee.id == line.employee_id).first()
        if not emp:
            continue
            
        record_type = "HRWP" # 4 chars
        
        # Employer code: 14 chars
        emp_code = clean_employer_code
        
        # Bank routing: 10 chars
        routing = APPROVED_BANK_CODES.get(emp.bank_code, "0000000000")[:10]
        
        # Labour card number: 14 chars
        labour_card = (emp.mohre_labour_card_number or "00000000000000")
        labour_card_formatted = f"{labour_card:>14}"[:14].replace(" ", "0") # zero padded or space padded. Mohre says 14 chars numeric.
        
        # Last 10 digits of IBAN
        iban_clean = emp.iban.replace(" ", "")
        iban_last_10 = iban_clean[-10:] if len(iban_clean) >= 10 else "0000000000"
        iban_last_10 = f"{iban_last_10:>10}"[:10].replace(" ", "0")
        
        # Amount in fils: 14 chars zero-padded
        fils_amount = to_fils(Decimal(line.transfer_amount_aed))
        fils_str = f"{fils_amount:014d}"
        
        # Payment date YYYYMMDD: 8 chars
        payment_date_str = line.payment_date.strftime("%Y%m%d")
        
        # Sequence number: 6 chars zero-padded
        seq_str = f"{idx:06d}"
        
        # Build line (80 chars + CRLF)
        detail_line = f"{record_type}{emp_code}{routing}{labour_card_formatted}{iban_last_10}{fils_str}{payment_date_str}{seq_str}\r\n"
        sif_lines.append(detail_line)

    # 3. Trailer Line
    # "TRWPS" (5) + total_records (6, zero-padded) + checksum (9, zero-padded, sum of fils mod 999999999)
    checksum = total_amount_fils % 999999999
    trailer = f"TRWPS{total_records_str}{checksum:09d}\r\n"
    sif_lines.append(trailer)

    sif_content = "".join(sif_lines)
    return sif_content, errors
