import logging
from datetime import date, datetime
from typing import List
from sqlalchemy.orm import Session

from wps_backend.database import SessionLocal
from wps_backend.models import DBEmployee
from wps_backend.visa_tracker_models import DBEmployeeDocument, DBDocumentAlert, DocumentStatus, DocumentType
from wps_backend.document_vault import compute_document_status, calculate_fine_exposure

logger = logging.getLogger("alert_scheduler")

# Mock Alert dispatch integrations
def send_email_alert(recipient: str, subject: str, body_html: str):
    logger.info(f"[Resend Email] Sent to: {recipient} | Subject: {subject}")

def send_whatsapp_alert(phone: str, message: str, lang: str = "en"):
    logger.info(f"[360dialog WhatsApp] Sent to: {phone} | Lang: {lang} | Msg: {message}")

def send_slack_alert(channel: str, blocks: dict):
    logger.info(f"[Slack Alert] Dispatched to: {channel} | Blocks: {len(blocks.get('blocks', []))} sections")

def process_and_dispatch_alerts(db: Session, current_date: date = None):
    """
    Scans all employee documents for expirations and dispatches alerts at UAE 7 AM.
    Alert milestones:
    - 90 days before expiry
    - 60 days before expiry
    - 30 days before expiry
    - 7 days before expiry
    - Day of expiry (0 days)
    - 7 days after expiry
    """
    if current_date is None:
        current_date = date.today()
        
    documents = db.query(DBEmployeeDocument).all()
    
    for doc in documents:
        # Fetch associated employee details
        employee = db.query(DBEmployee).filter(DBEmployee.id == doc.employee_id).first()
        if not employee:
            continue
            
        days_remaining = (doc.expiry_date - current_date).days
        alert_type = None
        
        # Decide Alert Type milestone
        if days_remaining == 90:
            alert_type = "90_day"
        elif days_remaining == 60:
            alert_type = "60_day"
        elif days_remaining == 30:
            alert_type = "30_day"
        elif days_remaining == 7:
            alert_type = "7_day"
        elif days_remaining == 0:
            alert_type = "expired"
        elif days_remaining == -7:
            alert_type = "7_day_post"
            
        if not alert_type:
            continue
            
        # Deduplication check: Check if alert was already sent in this cycle
        existing = db.query(DBDocumentAlert).filter(
            DBDocumentAlert.document_id == doc.id,
            DBDocumentAlert.alert_type == alert_type
        ).first()
        
        if existing:
            continue
            
        # Compute fine exposure
        fine_exposure = calculate_fine_exposure(doc.document_type, doc.expiry_date, current_date)
        
        # Determine recipients
        # Direct manager, HR admin, CFO (if expired), and employee
        hr_emails = ["hr@aetherlynx.com"]
        direct_manager_emails = ["manager@aetherlynx.com"]
        cfo_emails = ["cfo@aetherlynx.com"]
        employee_email = f"{employee.full_name_en.lower().replace(' ', '')}@aetherlynx.com"
        
        recipients = list(set(hr_emails + [employee_email]))
        if days_remaining <= 30:
            recipients = list(set(recipients + direct_manager_emails))
        if days_remaining <= 0:
            recipients = list(set(recipients + cfo_emails))
            
        # Build alert text/payload
        doc_type_str = getattr(doc.document_type, "value", str(doc.document_type))
        subject = f"UAE Compliance Alert: {doc_type_str.replace('_', ' ').upper()} Renewal Notice"
        message_body = f"Employee {employee.full_name_en}'s {doc_type_str} is expiring. Days remaining: {days_remaining}. Fine Exposure: AED {fine_exposure:,.2f}"
        
        # Dispatch via configured channels
        send_email_alert(recipients[0], subject, message_body)
        send_whatsapp_alert("+971500000000", message_body, "en")
        
        slack_blocks = {
            "blocks": [
                {
                    "type": "section",
                    "text": {
                        "type": "mrkdwn",
                        "text": f"*CRITICAL COMPLIANCE NOTICE*\n*Employee:* {employee.full_name_en}\n*Doc:* {doc_type_str}\n*Exposure:* AED {fine_exposure:,.2f}"
                    }
                }
            ]
        }
        send_slack_alert("#hr-compliance", slack_blocks)
        
        # Save alert record
        alert_record = DBDocumentAlert(
            employee_id=doc.employee_id,
            document_id=doc.id,
            alert_type=alert_type,
            sent_at=datetime.utcnow(),
            sent_to=recipients,
            channels_used=["EMAIL", "WHATSAPP", "SLACK"],
            acknowledged=False
        )
        db.add(alert_record)
        db.commit()

def run_daily_alerts():
    db = SessionLocal()
    try:
        process_and_dispatch_alerts(db)
    finally:
        db.close()
