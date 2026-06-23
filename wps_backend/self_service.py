import os
import io
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

# Import models
from wps_backend.models import DBUser, DBEmployee
from wps_backend.visa_tracker_models import DBEmployeeDocument

# Setup router
router = APIRouter(prefix="/api/v1/self-service", tags=["Self Service"])

# Schemas
from pydantic import BaseModel

class ProfileUpdateRequest(BaseModel):
    phone: Optional[str] = None
    address: Optional[str] = None
    emergencyContact: Optional[str] = None
    ctc: Optional[int] = None
    role: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None


# Dependencies
def get_db_dep(request: Request):
    from wps_backend.main import get_db
    db_gen = get_db(request)
    db = next(db_gen)
    try:
        yield db
    finally:
        try:
            next(db_gen)
        except StopIteration:
            pass

def get_current_user_dep(request: Request, db: Session = Depends(get_db_dep)):
    from wps_backend.main import get_current_user
    authorization = request.headers.get("authorization") or request.headers.get("Authorization")
    x_api_key = request.headers.get("x-api-key") or request.headers.get("X-API-Key")
    return get_current_user(authorization=authorization, x_api_key=x_api_key, db=db)


@router.get("/profile", response_model=dict)
@router.get("/profile/{userId}", response_model=dict)
def get_self_profile(
    userId: Optional[str] = None,
    db: Session = Depends(get_db_dep),
    user = Depends(get_current_user_dep)
):
    # Verify target userId matches
    if userId is not None and userId != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Cannot access another employee's profile"
        )
        
    db_user = db.query(DBUser).filter(DBUser.id == user.id, DBUser.tenant_id == user.tenant_id).first()
    if not db_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User profile not found")
        
    return {
        "id": db_user.id,
        "empId": db_user.emp_id,
        "name": db_user.name,
        "email": db_user.email,
        "department": db_user.department,
        "role": db_user.role.name if db_user.role else "Unknown",
        "isActive": db_user.is_active,
        "tenantId": db_user.tenant_id,
        "status": db_user.status,
        "doj": db_user.doj,
        "manager": db_user.manager,
        "empType": db_user.emp_type,
        "ctc": db_user.ctc,
        "location": db_user.location,
        "phone": db_user.phone,
        "address": db_user.address,
        "emergencyContact": db_user.emergency_contact,
        "createdAt": db_user.created_at.isoformat()
    }


@router.patch("/profile", response_model=dict)
@router.patch("/profile/{userId}", response_model=dict)
def update_self_profile(
    payload: ProfileUpdateRequest,
    userId: Optional[str] = None,
    db: Session = Depends(get_db_dep),
    user = Depends(get_current_user_dep)
):
    from wps_backend.main import write_cryptographic_audit_log
    
    # Verify target userId matches
    if userId is not None and userId != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Cannot update another employee's profile"
        )
        
    db_user = db.query(DBUser).filter(DBUser.id == user.id, DBUser.tenant_id == user.tenant_id).first()
    if not db_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User profile not found")
        
    # Explicitly reject updates to sensitive administrative fields (ctc, role, department, status)
    if payload.ctc is not None and payload.ctc != db_user.ctc:
        raise HTTPException(status_code=400, detail="Sensitive fields (ctc) cannot be modified via this endpoint.")
    if payload.role is not None and (db_user.role and payload.role != db_user.role.name):
        raise HTTPException(status_code=400, detail="Sensitive fields (role) cannot be modified via this endpoint.")
    if payload.department is not None and payload.department != db_user.department:
        raise HTTPException(status_code=400, detail="Sensitive fields (department) cannot be modified via this endpoint.")
    if payload.status is not None and payload.status != db_user.status:
        raise HTTPException(status_code=400, detail="Sensitive fields (status) cannot be modified via this endpoint.")
        
    # Update allowed fields
    updated_fields = []
    if payload.phone is not None:
        db_user.phone = payload.phone
        updated_fields.append("phone")
    if payload.address is not None:
        db_user.address = payload.address
        updated_fields.append("address")
    if payload.emergencyContact is not None:
        db_user.emergency_contact = payload.emergencyContact
        updated_fields.append("emergencyContact")
        
    # Write audit log if anything changed
    if updated_fields:
        write_cryptographic_audit_log(
            actor_id=user.id,
            action="UPDATE_SELF_PROFILE",
            resource=db_user.id,
            details={"updatedFields": updated_fields},
            tenant_id=user.tenant_id,
            db=db
        )
        db.commit()
        db.refresh(db_user)
        
    return {
        "id": db_user.id,
        "phone": db_user.phone,
        "address": db_user.address,
        "emergencyContact": db_user.emergency_contact,
        "status": "updated"
    }


@router.get("/documents", response_model=list)
def get_self_documents(
    db: Session = Depends(get_db_dep),
    user = Depends(get_current_user_dep)
):
    # Find employee record strictly using emp_id (never fallback to name)
    db_emp = db.query(DBEmployee).filter(
        (DBEmployee.id == user.emp_id) |
        (DBEmployee.mohre_labour_card_number == user.emp_id)
    ).first()
    
    if not db_emp:
        return []
        
    docs = db.query(DBEmployeeDocument).filter(
        DBEmployeeDocument.employee_id == db_emp.id
    ).all()
    
    return [{
        "id": d.id,
        "employeeId": d.employee_id,
        "documentType": d.document_type,
        "documentNumber": d.document_number,
        "issueDate": d.issue_date.isoformat(),
        "expiryDate": d.expiry_date.isoformat(),
        "issuingAuthority": d.issuing_authority,
        "issuingEmirate": d.issuing_emirate,
        "status": d.status,
        "filePath": d.file_path,
        "fileMimeType": d.file_mime_type,
        "gdrfaVerified": d.gdrfa_verified,
        "renewalState": d.renewal_state,
        "notes": d.notes
    } for d in docs]


@router.get("/documents/{documentId}/download")
def download_self_document(
    documentId: str,
    db: Session = Depends(get_db_dep),
    user = Depends(get_current_user_dep)
):
    from wps_backend.document_vault import decrypt_file_data, log_document_audit
    
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == documentId).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
        
    # Enforce strict ownership check
    db_emp = db.query(DBEmployee).filter(
        (DBEmployee.id == user.emp_id) |
        (DBEmployee.mohre_labour_card_number == user.emp_id)
    ).first()
    
    if not db_emp or doc.employee_id != db_emp.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Cannot access another employee's documents."
        )
        
    if not doc.file_path or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Encrypted file missing on disk.")
        
    # Read and decrypt file
    with open(doc.file_path, "rb") as f:
        encrypted_content = f.read()
    decrypted_content = decrypt_file_data(encrypted_content)
    
    log_document_audit(documentId, user.id, "DOWNLOAD", "127.0.0.1", db)
    
    return StreamingResponse(io.BytesIO(decrypted_content), media_type=doc.file_mime_type)


@router.post("/leave-request", status_code=status.HTTP_201_CREATED)
def self_service_leave_request(
    payload: dict,
    db: Session = Depends(get_db_dep),
    user = Depends(get_current_user_dep)
):
    # Ensure they don't specify another user
    if "userId" in payload and payload["userId"] != user.id:
        raise HTTPException(status_code=403, detail="Forbidden: Cannot create leave request for another employee.")
        
    from wps_backend.main import create_leave_request, LeaveRequestCreate
    
    # Convert dict to LeaveRequestCreate Pydantic model
    try:
        req_payload = LeaveRequestCreate(**payload)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid payload: {str(e)}")
        
    return create_leave_request(payload=req_payload, user=user, db=db)


@router.get("/payslips", response_model=dict)
def get_self_payslips(
    db: Session = Depends(get_db_dep),
    user = Depends(get_current_user_dep)
):
    # TODO: Payslip generation is a separate prerequisite feature and does not exist in the backend yet.
    return {"payslips": []}
