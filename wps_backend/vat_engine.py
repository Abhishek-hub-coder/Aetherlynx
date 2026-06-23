import re
import os
from datetime import date, timedelta
from decimal import Decimal
from io import BytesIO
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

import arabic_reshaper
from bidi.algorithm import get_display

# Register Arial font for bilingual Arabic rendering
font_path = "/System/Library/Fonts/Supplemental/Arial.ttf"
bold_font_path = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

HAS_ARIAL = False
if os.path.exists(font_path) and os.path.exists(bold_font_path):
    try:
        pdfmetrics.registerFont(TTFont("Arial", font_path))
        pdfmetrics.registerFont(TTFont("Arial-Bold", bold_font_path))
        HAS_ARIAL = True
    except Exception:
        HAS_ARIAL = False


def set_pdf_font(p: canvas.Canvas, font_name: str, size: float):
    """Sets the PDF font to Arial (if available) or falls back to Helvetica."""
    if HAS_ARIAL:
        if "Bold" in font_name:
            p.setFont("Arial-Bold", size)
        else:
            p.setFont("Arial", size)
    else:
        if "Bold" in font_name:
            p.setFont("Helvetica-Bold", size)
        else:
            p.setFont("Helvetica", size)


def get_ar(text: str) -> str:
    """Helper to reshape and reverse Arabic text for proper RTL rendering."""
    if not text:
        return ""
    # Only shape if we actually have Arial registered and there are Arabic characters
    if HAS_ARIAL:
        reshaped = arabic_reshaper.reshape(text)
        return get_display(reshaped)
    return text


def validate_trn(trn: str) -> bool:
    """
    Validates UAE TRN (Tax Registration Number) format: 100-XXXXXXXXX-XXXXX-XXXXX
    where X represents a digit (15 digits total excluding hyphens).
    """
    if not trn:
        return False
    pattern = re.compile(r"^100-\d{9}-\d{5}-\d{5}$")
    return bool(pattern.match(trn))


def categorize_hr_service(service_type: str) -> str:
    """
    Categorises HR services based on UAE VAT rules.
    Returns: 'TAXABLE', 'EXEMPT', or 'ZERO_RATED'
    """
    s = service_type.lower().strip()
    
    # Taxable (5% VAT)
    if s in [
        "recruitment", "recruitment agency fees", "recruitment_fees",
        "training", "external_training", "training services",
        "secondment", "secondment_arrangements", "staff_leasing", "staff leasing/secondment",
        "outsourcing", "hr outsourcing", "hr consultancy", "consultancy",
        "relocation", "relocation support services", "relocation_services",
        "taxable"
    ]:
        return "TAXABLE"
        
    # Exempt (0% VAT)
    elif s in [
        "salary", "salaries", "salary payments",
        "insurance", "insurance premiums", "medical_insurance",
        "visa", "visa fees", "visa_fees",
        "exempt"
    ]:
        return "EXEMPT"
        
    # Zero-rated (0% VAT - Export of services)
    elif s in [
        "export_training", "export of services", "export",
        "zero_rated", "zero-rated"
    ]:
        return "ZERO_RATED"
        
    return "TAXABLE"


def calculate_vat(amount: Decimal, transaction_type: str) -> tuple[Decimal, Decimal]:
    """
    Calculates VAT (5% for taxable, 0% for exempt/zero_rated) with Decimal precision.
    Returns: (vat_amount_aed, total_aed)
    """
    if transaction_type == "TAXABLE":
        vat_amount = amount * Decimal("0.05")
    else:
        vat_amount = Decimal("0.00")
        
    total = amount + vat_amount
    return vat_amount.quantize(Decimal("0.01")), total.quantize(Decimal("0.01"))


def generate_sequential_invoice_number(db: Session, supply_date: date) -> str:
    """
    Generates the next sequential invoice number in the format INV-YYYY-MM-XXXX
    """
    from wps_backend.models import DBVATTransaction
    year = supply_date.year
    month = supply_date.month
    
    # Start/end range for the month
    start_date = date(year, month, 1)
    if month == 12:
        end_date = date(year + 1, 1, 1)
    else:
        end_date = date(year, month + 1, 1)
        
    count = db.query(DBVATTransaction).filter(
        DBVATTransaction.supply_date >= start_date,
        DBVATTransaction.supply_date < end_date
    ).count()
    
    return f"INV-{year:04d}-{month:02d}-{(count + 1):04d}"


def generate_fta_invoice_pdf(transaction) -> bytes:
    """
    Generates a bilingual (EN/AR) FTA-compliant Tax Invoice PDF.
    """
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Draw Background Decoration
    p.setFillColor(colors.HexColor("#0F172A"))  # Sleek dark slate banner
    p.rect(0, height - 120, width, 120, fill=True, stroke=False)
    
    # 1. Main Title (Bilingual)
    p.setFillColor(colors.white)
    set_pdf_font(p, "Arial-Bold", 20)
    p.drawString(40, height - 50, "TAX INVOICE")
    
    # Draw Arabic text
    p.drawString(width - 200, height - 50, get_ar("فاتورة ضريبية"))
    
    # Subtitle
    set_pdf_font(p, "Arial", 10)
    p.setFillColor(colors.HexColor("#94A3B8"))
    p.drawString(40, height - 75, "FTA COMPLIANT TAX RECORD · دولة الإمارات العربية المتحدة")
    p.drawString(40, height - 90, "Issued by AetherLynx UAE")
    
    # Draw details divider
    p.setStrokeColor(colors.HexColor("#CBD5E1"))
    p.setLineWidth(1)
    p.line(40, height - 140, width - 40, height - 140)
    
    # 2. Supplier & Customer Details (Bilingual)
    p.setFillColor(colors.black)
    
    # Supplier Column
    set_pdf_font(p, "Arial-Bold", 10)
    p.drawString(40, height - 165, "Supplier Details / تفاصيل المورد")
    set_pdf_font(p, "Arial", 9)
    p.drawString(40, height - 180, "AetherLynx UAE (HR Department)")
    p.drawString(40, height - 195, "Address: Downtown Boulevard, Dubai, UAE")
    p.drawString(40, height - 210, get_ar("العنوان: وسط المدينة، دبي، الإمارات"))
    p.drawString(40, height - 225, f"Supplier TRN: {transaction.supplier_trn or '100-123456789-12345-12345'}")
    
    # Invoice Parameters Column
    set_pdf_font(p, "Arial-Bold", 10)
    p.drawString(width - 260, height - 165, "Invoice Metadata / بيانات الفاتورة")
    set_pdf_font(p, "Arial", 9)
    p.drawString(width - 260, height - 180, f"Invoice No: {transaction.invoice_number}")
    p.drawString(width - 260, height - 195, f"Issue Date: {date.today().isoformat()}")
    p.drawString(width - 260, height - 210, f"Supply Date: {transaction.supply_date.isoformat()}")
    if transaction.customer_trn:
        p.drawString(width - 260, height - 225, f"Customer TRN: {transaction.customer_trn}")
    else:
        p.drawString(width - 260, height - 225, "Customer TRN: N/A")
        
    p.line(40, height - 250, width - 40, height - 250)
    
    # 3. Transaction Items Header Table
    p.setFillColor(colors.HexColor("#F1F5F9"))
    p.rect(40, height - 280, width - 80, 25, fill=True, stroke=False)
    p.setFillColor(colors.black)
    
    set_pdf_font(p, "Arial-Bold", 9)
    p.drawString(50, height - 272, "Description / الوصف")
    p.drawString(300, height - 272, "Category / الفئة")
    p.drawString(390, height - 272, "Subtotal / المجموع")
    p.drawString(460, height - 272, "VAT % / الضريبة")
    p.drawString(510, height - 272, "Total / الإجمالي")
    
    # Transaction Content Line
    set_pdf_font(p, "Arial", 9)
    p.drawString(50, height - 310, transaction.description[:35])
    p.drawString(300, height - 310, transaction.transaction_type)
    p.drawString(390, height - 310, f"{float(transaction.amount_aed):,.2f} AED")
    
    vat_rate = "5%" if transaction.transaction_type == "TAXABLE" else "0%"
    p.drawString(460, height - 310, vat_rate)
    p.drawString(510, height - 310, f"{float(transaction.total_aed):,.2f} AED")
    
    p.line(40, height - 330, width - 40, height - 330)
    
    # 4. Financial Calculations Summary Box
    summary_y = height - 360
    set_pdf_font(p, "Arial-Bold", 10)
    p.drawString(320, summary_y, "Summary / ملخص الحساب")
    
    set_pdf_font(p, "Arial", 9)
    p.drawString(320, summary_y - 20, "Taxable Subtotal (AED):")
    p.drawString(510, summary_y - 20, f"{float(transaction.amount_aed):,.2f}")
    
    p.drawString(320, summary_y - 35, "VAT Amount (5%):")
    p.drawString(510, summary_y - 35, f"{float(transaction.vat_amount_aed):,.2f}")
    
    p.line(320, summary_y - 42, width - 40, summary_y - 42)
    
    set_pdf_font(p, "Arial-Bold", 10)
    p.drawString(320, summary_y - 57, "Total Due (AED):")
    p.drawString(510, summary_y - 57, f"{float(transaction.total_aed):,.2f}")
    
    # 5. Declarations & Audit Trail Footer
    footer_y = summary_y - 120
    p.setFillColor(colors.HexColor("#F8FAFC"))
    p.rect(40, footer_y, width - 80, 50, fill=True, stroke=True)
    p.setFillColor(colors.black)
    
    set_pdf_font(p, "Arial-Bold", 8)
    p.drawString(50, footer_y + 35, "FTA COMPLIANCE STATEMENT / إقرار الهيئة الاتحادية للضرائب:")
    set_pdf_font(p, "Arial", 7.5)
    p.drawString(50, footer_y + 20, "This invoice is generated in compliance with UAE Federal Law No. 8 of 2017 on Value Added Tax.")
    p.drawString(50, footer_y + 8, get_ar("تم إنشاء هذه الفاتورة تماشياً مع المرسوم بقانون اتحادي رقم ٨ لسنة ٢٠١٧ بشأن ضريبة القيمة المضافة."))
    
    p.showPage()
    p.save()
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes


def get_vat_summary(db: Session, month: str) -> dict:
    """
    Computes monthly input/output VAT breakdown for the HR department.
    Month format: YYYY-MM
    """
    from wps_backend.models import DBVATTransaction
    
    year, m = map(int, month.split("-"))
    start_date = date(year, m, 1)
    if m == 12:
        end_date = date(year + 1, 1, 1)
    else:
        end_date = date(year, m + 1, 1)
        
    transactions = db.query(DBVATTransaction).filter(
        DBVATTransaction.supply_date >= start_date,
        DBVATTransaction.supply_date < end_date
    ).all()
    
    input_taxable = Decimal("0.00")
    input_exempt = Decimal("0.00")
    input_zero_rated = Decimal("0.00")
    input_vat = Decimal("0.00")
    
    output_taxable = Decimal("0.00")
    output_exempt = Decimal("0.00")
    output_zero_rated = Decimal("0.00")
    output_vat = Decimal("0.00")
    
    for tx in transactions:
        amt = Decimal(tx.amount_aed)
        vat = Decimal(tx.vat_amount_aed)
        
        if tx.direction == "INPUT":
            if tx.transaction_type == "TAXABLE":
                input_taxable += amt
                input_vat += vat
            elif tx.transaction_type == "EXEMPT":
                input_exempt += amt
            elif tx.transaction_type == "ZERO_RATED":
                input_zero_rated += amt
        else: # OUTPUT
            if tx.transaction_type == "TAXABLE":
                output_taxable += amt
                output_vat += vat
            elif tx.transaction_type == "EXEMPT":
                output_exempt += amt
            elif tx.transaction_type == "ZERO_RATED":
                output_zero_rated += amt
                
    total_net_vat = output_vat - input_vat
    
    return {
        "month": month,
        "input_vat_summary": {
            "taxable_subtotal_aed": float(input_taxable),
            "exempt_subtotal_aed": float(input_exempt),
            "zero_rated_subtotal_aed": float(input_zero_rated),
            "vat_amount_aed": float(input_vat),
            "total_aed": float(input_taxable + input_exempt + input_zero_rated + input_vat)
        },
        "output_vat_summary": {
            "taxable_subtotal_aed": float(output_taxable),
            "exempt_subtotal_aed": float(output_exempt),
            "zero_rated_subtotal_aed": float(output_zero_rated),
            "vat_amount_aed": float(output_vat),
            "total_aed": float(output_taxable + output_exempt + output_zero_rated + output_vat)
        },
        "net_vat_liability_aed": float(total_net_vat)
    }
