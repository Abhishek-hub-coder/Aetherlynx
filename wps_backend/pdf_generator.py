from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors

def generate_mohre_form_6(
    employee_name: str, 
    employee_id: str, 
    department: str, 
    basic_salary: float, 
    termination_reason: str, 
    last_working_date: str
) -> bytes:
    """
    Generates pre-filled MOHRE Form 6 (Termination Notice) PDF.
    """
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Navy Banner
    p.setFillColor(colors.HexColor("#1A365D"))
    p.rect(0, height - 100, width, 100, fill=True, stroke=False)
    p.setFillColor(colors.white)
    p.setFont("Helvetica-Bold", 16)
    p.drawString(40, height - 55, "MINISTRY OF HUMAN RESOURCES & EMIRATISATION")
    p.setFont("Helvetica", 10)
    p.drawString(40, height - 75, "UNITED ARAB EMIRATES · MOHRE FORM 6 (TERMINATION NOTICE)")
    
    # Title
    p.setFillColor(colors.black)
    p.setFont("Helvetica-Bold", 14)
    p.drawString(40, height - 140, "Official Record of Employment Termination")
    p.setStrokeColor(colors.HexColor("#CBD5E1"))
    p.line(40, height - 150, width - 40, height - 150)
    
    fields = [
        ("Employee Profile Details", ""),
        ("Employee Reference ID", employee_id),
        ("Employee Full Name", employee_name),
        ("Corporate Department", department),
        ("Basic Salary Contracted (AED)", f"{basic_salary:,.2f}"),
        ("Termination Parameters", ""),
        ("Authorized Termination Type", "Termination for Cause (Article 44)" if "cause" in termination_reason.lower() else "Redundancy / Resignation"),
        ("Official Reason / Suspected Infraction", termination_reason or "End of Contract / Redundancy"),
        ("Last Active Working Date", last_working_date),
        ("Submission Timestamp", last_working_date)
    ]
    
    y = height - 180
    for field_name, value in fields:
        if value == "":
            p.setFont("Helvetica-Bold", 12)
            p.setFillColor(colors.HexColor("#1A365D"))
            p.drawString(40, y, field_name)
            y -= 20
        else:
            p.setFont("Helvetica-Bold", 10)
            p.setFillColor(colors.HexColor("#475569"))
            p.drawString(40, y, field_name)
            p.setFont("Helvetica", 10)
            p.setFillColor(colors.black)
            p.drawString(300, y, str(value))
            p.line(40, y - 5, width - 40, y - 5)
            y -= 30
            
    # Legal Disclaimer / Signature
    y -= 20
    p.setFont("Helvetica-Bold", 10)
    p.drawString(40, y, "MOHRE Portal Declaration:")
    p.setFont("Helvetica-Oblique", 9)
    p.setFillColor(colors.HexColor("#64748B"))
    y -= 15
    p.drawString(40, y, "This notice is legally binding. The employer declares all above inputs are true and accurate.")
    
    y -= 50
    p.setStrokeColor(colors.black)
    p.line(40, y, 200, y)
    p.line(width - 200, y, width - 40, y)
    y -= 15
    p.setFont("Helvetica", 9)
    p.drawString(40, y, "Authorized HR Signature")
    p.drawString(width - 200, y, "MOHRE Officer Stamp")
    
    p.showPage()
    p.save()
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes

def generate_mohre_absence_report(
    employee_name: str, 
    employee_id: str, 
    last_working_date: str,
    reason: str
) -> bytes:
    """
    Generates pre-filled MOHRE Absence Report (abandonment/AWOL) PDF.
    """
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Red Banner
    p.setFillColor(colors.HexColor("#B91C1C"))
    p.rect(0, height - 100, width, 100, fill=True, stroke=False)
    p.setFillColor(colors.white)
    p.setFont("Helvetica-Bold", 16)
    p.drawString(40, height - 55, "MINISTRY OF HUMAN RESOURCES & EMIRATISATION")
    p.setFont("Helvetica", 10)
    p.drawString(40, height - 75, "UNITED ARAB EMIRATES · MOHRE ABSENCE REPORT (AWOL)")
    
    # Title
    p.setFillColor(colors.black)
    p.setFont("Helvetica-Bold", 14)
    p.drawString(40, height - 140, "Official Notification of Employment Abandonment")
    p.setStrokeColor(colors.HexColor("#CBD5E1"))
    p.line(40, height - 150, width - 40, height - 150)
    
    fields = [
        ("Absconding Employee Details", ""),
        ("Employee Reference ID", employee_id),
        ("Employee Full Name", employee_name),
        ("Abandonment Parameters", ""),
        ("Consecutive Absent Days", "7+ Days Without Notice"),
        ("Last Active Date of Work", last_working_date),
        ("Notice of Report Filing", last_working_date),
        ("Employer Reason / Details", reason or "Absent without notice for more than 7 consecutive days")
    ]
    
    y = height - 180
    for field_name, value in fields:
        if value == "":
            p.setFont("Helvetica-Bold", 12)
            p.setFillColor(colors.HexColor("#B91C1C"))
            p.drawString(40, y, field_name)
            y -= 20
        else:
            p.setFont("Helvetica-Bold", 10)
            p.setFillColor(colors.HexColor("#475569"))
            p.drawString(40, y, field_name)
            p.setFont("Helvetica", 10)
            p.setFillColor(colors.black)
            p.drawString(300, y, str(value))
            p.line(40, y - 5, width - 40, y - 5)
            y -= 30
            
    # Legal Disclaimer / Signature
    y -= 20
    p.setFont("Helvetica-Bold", 10)
    p.drawString(40, y, "MOHRE Absconding Policy Declaration:")
    p.setFont("Helvetica-Oblique", 9)
    p.setFillColor(colors.HexColor("#64748B"))
    y -= 15
    p.drawString(40, y, "Filing a false absence report is subject to a fine of AED 20,000 and trade restriction.")
    
    y -= 50
    p.setStrokeColor(colors.black)
    p.line(40, y, 200, y)
    p.line(width - 200, y, width - 40, y)
    y -= 15
    p.setFont("Helvetica", 9)
    p.drawString(40, y, "Authorized Employer Signature")
    p.drawString(width - 200, y, "Tawteen Officer Stamp")
    
    p.showPage()
    p.save()
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes

def generate_gdrfa_visa_cancellation(
    employee_name: str, 
    employee_id: str, 
    passport_number: str,
    last_working_date: str
) -> bytes:
    """
    Generates pre-filled GDRFA Visa Cancellation Request PDF.
    """
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Gold/Bronze Banner
    p.setFillColor(colors.HexColor("#D97706"))
    p.rect(0, height - 100, width, 100, fill=True, stroke=False)
    p.setFillColor(colors.white)
    p.setFont("Helvetica-Bold", 16)
    p.drawString(40, height - 55, "GENERAL DIRECTORATE OF RESIDENCY & FOREIGNERS AFFAIRS")
    p.setFont("Helvetica", 10)
    p.drawString(40, height - 75, "DUBAI, UAE · GDRFA RESIDENCE VISA CANCELLATION REQUEST")
    
    # Title
    p.setFillColor(colors.black)
    p.setFont("Helvetica-Bold", 14)
    p.drawString(40, height - 140, "Residence Visa Cancellation Application")
    p.setStrokeColor(colors.HexColor("#CBD5E1"))
    p.line(40, height - 150, width - 40, height - 150)
    
    fields = [
        ("Visa Sponsor and Holder Details", ""),
        ("Sponsor (Company) ID", "AetherLynx UAE"),
        ("Employee ID Reference", employee_id),
        ("Visa Holder Full Name", employee_name),
        ("Passport Reference Number", passport_number or "N/A"),
        ("Cancellation Details", ""),
        ("Reason for Visa Cancellation", "Employment Contract Termination"),
        ("Grace Period Expiry", "30 Days from Last Working Date"),
        ("Requested Cancellation Date", last_working_date)
    ]
    
    y = height - 180
    for field_name, value in fields:
        if value == "":
            p.setFont("Helvetica-Bold", 12)
            p.setFillColor(colors.HexColor("#D97706"))
            p.drawString(40, y, field_name)
            y -= 20
        else:
            p.setFont("Helvetica-Bold", 10)
            p.setFillColor(colors.HexColor("#475569"))
            p.drawString(40, y, field_name)
            p.setFont("Helvetica", 10)
            p.setFillColor(colors.black)
            p.drawString(300, y, str(value))
            p.line(40, y - 5, width - 40, y - 5)
            y -= 30
            
    # Legal Disclaimer / Signature
    y -= 20
    p.setFont("Helvetica-Bold", 10)
    p.drawString(40, y, "GDRFA Declaration:")
    p.setFont("Helvetica-Oblique", 9)
    p.setFillColor(colors.HexColor("#64748B"))
    y -= 15
    p.drawString(40, y, "The sponsor warrants that the employee has received all financial dues prior to cancellation.")
    
    y -= 50
    p.setStrokeColor(colors.black)
    p.line(40, y, 200, y)
    p.line(width - 200, y, width - 40, y)
    y -= 15
    p.setFont("Helvetica", 9)
    p.drawString(40, y, "Authorized Sponsor Signature")
    p.drawString(width - 200, y, "GDRFA Immigration Stamp")
    
    p.showPage()
    p.save()
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
