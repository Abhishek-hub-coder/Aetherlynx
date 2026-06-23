from datetime import date, datetime
from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException
from wps_backend.models import DBTrackedDocument

# Per-region valid document sets
VALID_DOCUMENTS_BY_REGION = {
    "me-central-1": {
        "visa", 
        "emirates_id", 
        "labor_card", 
        "medical_insurance", 
        "trade_license", 
        "passport"
    },
    "ap-south-1": {
        "passport", 
        "pan_card", 
        "professional_certification", 
        "work_permit", 
        "driving_license"
    }
}

def validate_document_type_for_region(document_type: str, region: str):
    """
    Validates if the given document type is allowed for the specified region.
    Raises an HTTPException (400) if invalid.
    """
    allowed = VALID_DOCUMENTS_BY_REGION.get(region)
    if allowed is None:
        raise HTTPException(
            status_code=400,
            detail=f"Region '{region}' is not supported."
        )
    if document_type not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Document type '{document_type}' is not valid for region '{region}'."
        )

def check_expiring_documents(
    db: Session, 
    tenant_id: str, 
    region: Optional[str] = None, 
    current_date: Optional[date] = None
) -> List[Tuple[DBTrackedDocument, str, int]]:
    """
    Scans tracked documents for a given tenant, optionally filtering by region,
    and returns documents that are expiring within 90 days.
    
    Returns:
        List of tuples: [(document, urgency, days_remaining), ...]
        where urgency is either 'critical' (<= 30 days) or 'warning' (31-90 days).
    """
    if current_date is None:
        current_date = date.today()

    query = db.query(DBTrackedDocument).filter(DBTrackedDocument.tenant_id == tenant_id)
    if region:
        query = query.filter(DBTrackedDocument.region == region)
        
    documents = query.all()
    expiring_docs = []

    for doc in documents:
        # Skip cancelled documents
        if doc.status == "cancelled":
            continue
            
        days_remaining = (doc.expiry_date - current_date).days
        
        # Determine urgency and status dynamically
        urgency = None
        if days_remaining <= 30:
            urgency = "critical"
        elif days_remaining <= 90:
            urgency = "warning"
            
        if urgency:
            expiring_docs.append((doc, urgency, days_remaining))
            
    return expiring_docs
