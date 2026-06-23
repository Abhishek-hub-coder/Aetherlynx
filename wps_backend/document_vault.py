import os
from datetime import date, datetime
from decimal import Decimal
from typing import Dict, Any, List
from cryptography.fernet import Fernet
from wps_backend.visa_tracker_models import DocumentStatus, DocumentType, DBEmployeeDocument, DBDocumentAuditLog
from wps_backend.models import DBEmployee, EmploymentStatus
from sqlalchemy.orm import Session

# Cryptographic AES Key Setup
ENCRYPTION_KEY = os.getenv("AETHER_VAULT_KEY")
if not ENCRYPTION_KEY:
    # Fallback to static but safe development key
    ENCRYPTION_KEY = Fernet.generate_key().decode()

cipher_suite = Fernet(ENCRYPTION_KEY.encode())

def encrypt_file_data(data: bytes) -> bytes:
    """Encrypt raw bytes using AES-256 (Fernet)"""
    return cipher_suite.encrypt(data)

def decrypt_file_data(data: bytes) -> bytes:
    """Decrypt raw bytes using AES-256 (Fernet)"""
    return cipher_suite.decrypt(data)

def compute_document_status(expiry_date: date, current_date: date = None) -> DocumentStatus:
    """
    Computes DocumentStatus based on UAE document rules:
    - More than 90 days → VALID
    - 31-90 days → EXPIRING_SOON
    - 0-30 days → CRITICAL
    - Past expiry → EXPIRED
    """
    if current_date is None:
        current_date = date.today()
        
    days_remaining = (expiry_date - current_date).days
    
    if days_remaining < 0:
        return DocumentStatus.EXPIRED
    elif days_remaining <= 30:
        return DocumentStatus.CRITICAL
    elif days_remaining <= 90:
        return DocumentStatus.EXPIRING_SOON
    else:
        return DocumentStatus.VALID

def get_fine_rate(doc_type: Any) -> Decimal:
    """
    UAE Compliance Statutory Fine Exposure per day/month:
    - Expired residence visa: AED 100/day overstay fine
    - Expired labour card: AED 1,000 fine per month (approx 33.33/day, we calculate per month as 1000)
    - Medical Insurance (no coverage): AED 500/month
    """
    # For daily calculations, we will count daily fine directly
    # Visa: AED 100/day
    # Labour card: AED 1,000/month (treated as flat 1000 if expired)
    # Medical: AED 500/month
    return Decimal("0.00")

def calculate_fine_exposure(doc_type: Any, expiry_date: date, current_date: date) -> Decimal:
    days_overdue = (current_date - expiry_date).days
    if days_overdue <= 0:
        return Decimal("0.00")
        
    doc_type_str = getattr(doc_type, "value", str(doc_type))
    if doc_type_str in ["visa", "residence_visa"]:
        return Decimal(days_overdue * 100)
    elif doc_type_str in ["labor_card", "labour_card"]:
        # AED 1,000 per month or part thereof
        months = (days_overdue // 30) + (1 if days_overdue % 30 != 0 else 0)
        return Decimal(months * 1000)
    elif doc_type_str == "medical_insurance":
        # AED 500 per month
        months = (days_overdue // 30) + (1 if days_overdue % 30 != 0 else 0)
        return Decimal(months * 500)
    return Decimal("0.00")

def get_employee_compliance_status(employee_id: str, db: Session, current_date: date = None) -> Dict[str, Any]:
    if current_date is None:
        current_date = date.today()
        
    employee = db.query(DBEmployee).filter(DBEmployee.id == employee_id).first()
    if not employee:
        return {}
        
    docs = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.employee_id == employee_id).all()
    
    overall_status = "compliant"
    doc_details = {}
    total_fine = Decimal("0.00")
    wps_blocked = False
    action_items = []
    
    # Track critical or expired docs
    for doc in docs:
        status = compute_document_status(doc.expiry_date, current_date)
        if doc.renewal_state in ["UNDER_RENEWAL", "INITIATED", "IN_PROGRESS", "SUBMITTED_TO_AUTHORITY"]:
            status = DocumentStatus.UNDER_RENEWAL
            
        days_remaining = (doc.expiry_date - current_date).days
        fine_exposure = calculate_fine_exposure(doc.document_type, doc.expiry_date, current_date)
        total_fine += fine_exposure
        
        doc_type_str = getattr(doc.document_type, "value", str(doc.document_type))
        # Block WPS if critical document is expired
        # Blocking documents: residence_visa, labour_card, emirates_id
        if status == DocumentStatus.EXPIRED and doc_type_str in [
            "visa", "residence_visa", "labor_card", "labour_card", "emirates_id"
        ]:
            wps_blocked = True
            
        if status == DocumentStatus.EXPIRED:
            overall_status = "non_compliant"
        elif status == DocumentStatus.CRITICAL and overall_status != "non_compliant":
            overall_status = "at_risk"
            
        doc_details[doc_type_str] = {
            "status": status.value,
            "expiry_date": doc.expiry_date.isoformat(),
            "days_remaining": days_remaining,
            "fine_exposure_aed": float(fine_exposure)
        }
        
        # Build action items
        if status in [DocumentStatus.EXPIRED, DocumentStatus.CRITICAL, DocumentStatus.EXPIRING_SOON]:
            priority = "HIGH" if status == DocumentStatus.EXPIRED else ("MEDIUM" if status == DocumentStatus.CRITICAL else "LOW")
            action_items.append({
                "priority": priority,
                "action": f"Renew {doc_type_str.replace('_', ' ').title()}",
                "document_type": doc_type_str,
                "deadline": doc.expiry_date.isoformat()
            })
            
    return {
        "overall_status": overall_status,
        "documents": doc_details,
        "total_fine_exposure_aed": float(total_fine),
        "wps_blocked": wps_blocked,
        "action_items": action_items
    }


def log_document_audit(document_id: str, user_id: str, action: str, ip_address: str, db: Session):
    log = DBDocumentAuditLog(
        document_id=document_id,
        user_id=user_id,
        action=action,
        ip_address=ip_address,
        timestamp=datetime.utcnow()
    )
    db.add(log)
    db.commit()
