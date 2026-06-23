import uuid
from datetime import date, datetime
from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field
from sqlalchemy import Column, String, Date, DateTime, Boolean, ForeignKey, Enum as SQLEnum, JSON
from sqlalchemy.orm import relationship
from wps_backend.database import Base

class DocumentType(str, Enum):
    # UAE
    VISA = "visa"
    EMIRATES_ID = "emirates_id"
    LABOR_CARD = "labor_card"
    MEDICAL_INSURANCE = "medical_insurance"
    TRADE_LICENSE = "trade_license"
    PASSPORT = "passport"
    # India
    PAN_CARD = "pan_card"
    PROFESSIONAL_CERTIFICATION = "professional_certification"
    WORK_PERMIT = "work_permit"
    DRIVING_LICENSE = "driving_license"

    # Legacy aliases
    RESIDENCE_VISA = "visa"
    LABOUR_CARD = "labor_card"

class DocumentStatus(str, Enum):
    VALID = "valid"
    EXPIRING_SOON = "expiring_soon"  # within 90 days
    CRITICAL = "critical"            # within 30 days
    EXPIRED = "expired"
    UNDER_RENEWAL = "under_renewal"
    CANCELLED = "cancelled"

class RenewalState(str, Enum):
    NOT_STARTED = "NOT_STARTED"
    INITIATED = "INITIATED"
    IN_PROGRESS = "IN_PROGRESS"
    SUBMITTED_TO_AUTHORITY = "SUBMITTED_TO_AUTHORITY"
    APPROVED = "APPROVED"
    COMPLETED = "COMPLETED"
    REJECTED = "REJECTED"

# --- SQLAlchemy Models ---
from wps_backend.models import DBTrackedDocument
DBEmployeeDocument = DBTrackedDocument



class DBDocumentAlert(Base):
    __tablename__ = "document_alerts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, nullable=False, index=True)
    document_id = Column(String, nullable=False, index=True)
    alert_type = Column(String, nullable=False)          # "90_day", "60_day", "30_day", "7_day", "expired", "7_day_post", "escalation"
    sent_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    sent_to = Column(JSON, nullable=False)               # List of emails
    channels_used = Column(JSON, nullable=False)         # List of channels (email, whatsapp, slack)
    acknowledged = Column(Boolean, nullable=False, default=False)
    acknowledged_by = Column(String, nullable=True)
    acknowledged_at = Column(DateTime, nullable=True)


class DBDocumentAuditLog(Base):
    __tablename__ = "document_audit_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String, nullable=False, index=True)
    user_id = Column(String, nullable=False)
    action = Column(String, nullable=False)             # "UPLOAD", "VIEW", "DOWNLOAD", "DELETE", "VERIFY"
    timestamp = Column(DateTime, nullable=False, default=datetime.utcnow)
    ip_address = Column(String, nullable=False)


# --- Pydantic Schemas ---

class EmployeeDocumentCreate(BaseModel):
    employee_id: str
    document_type: DocumentType
    document_number: str
    issue_date: date
    expiry_date: date
    issuing_authority: str
    issuing_emirate: str
    notes: Optional[str] = None

class EmployeeDocumentResponse(BaseModel):
    id: str
    employee_id: str
    document_type: DocumentType
    document_number: str
    issue_date: date
    expiry_date: date
    issuing_authority: str
    issuing_emirate: str
    status: DocumentStatus
    file_path: Optional[str] = None
    file_mime_type: Optional[str] = None
    gdrfa_verified: bool
    gdrfa_last_checked: Optional[datetime] = None
    renewal_initiated_date: Optional[date] = None
    renewal_completed_date: Optional[date] = None
    renewal_state: RenewalState
    notes: Optional[str] = None
    created_by: str
    updated_at: datetime

    class Config:
        from_attributes = True
