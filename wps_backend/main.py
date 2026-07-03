import os
import uuid
import logging
import json
import hashlib
import re
import jwt
import bcrypt
from decimal import Decimal
from datetime import date, datetime, timedelta
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status, Header, Request
from sqlalchemy.orm import Session
from apscheduler.schedulers.background import BackgroundScheduler
import requests

from wps_backend.database import Base, engine, SessionLocal

def get_db(request: Request = None):
    # Dynamic per-tenant region routing
    region = "me-central-1"  # Default region
    
    if request is not None:
        # 1. Resolve from JWT Token (Bearer Auth)
        auth_header = request.headers.get("authorization") or request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            try:
                decoded = jwt.decode(token, options={"verify_signature": False})
                tenant_id = decoded.get("tenantId")
                if tenant_id:
                    from wps_backend.database import GlobalSessionLocal, DBGlobalTenantMapping
                    global_db = GlobalSessionLocal()
                    try:
                        tenant_map = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.tenant_id == tenant_id).first()
                        if tenant_map:
                            region = tenant_map.region
                        elif "region" in decoded:
                            region = decoded["region"]
                    finally:
                        global_db.close()
                elif "region" in decoded:
                    region = decoded["region"]
            except Exception:
                pass
        
        # 2. Resolve from API Key Auth
        if region == "me-central-1":
            api_key = request.headers.get("x-api-key") or request.headers.get("X-API-Key")
            if api_key:
                from wps_backend.database import GlobalSessionLocal, DBGlobalTenantMapping
                global_db = GlobalSessionLocal()
                try:
                    mapping = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.api_key == api_key).first()
                    if mapping:
                        region = mapping.region
                except Exception:
                    pass
                finally:
                    global_db.close()

    from wps_backend.database import REGIONAL_SESSIONS
    session_maker = REGIONAL_SESSIONS.get(region, REGIONAL_SESSIONS["me-central-1"])
    db = session_maker()
    try:
        yield db
    finally:
        db.close()

from wps_backend.models import (
    DBEmployee, DBWPSPayrollRun, DBWPSPayrollLine, 
    DBAlertConfiguration, DBAuditTrail, DBGratuityAccrual,
    PayrollRunCreate, AlertConfigSchema, 
    PayrollRunStatus, ValidationStatus, 
    EmploymentStatus, ErrorSeverity, 
    WPSValidationError, DBTenant, DBUser, DBRole, 
    DBRequestedTransaction, DBAuditLog, DBPolicy, 
    DBRewardClaim, DBIncentiveCampaign, DBSocialWallPost, 
    DBDepartmentBudget, DBLeaveType, DBLeaveBalance,
    DBLeaveRequest, DBPublicHoliday,
    DBCRMLead,DBCRMActivity,
    DBCRMLeadAssignment,DBCRMLeadCounter,CRMLeadStage,CRMActivityType,
)
from wps_backend.validators import validate_payroll_run
from wps_backend.sif_generator import generate_sif_file, to_fils

from wps_backend.logging_config import setup_logging
import structlog
import time
from sqlalchemy import text

setup_logging()
logger = structlog.get_logger("wps_backend")


# Import Visa and Residency tracking modules
from wps_backend.visa_tracker_models import (
    DocumentType, DocumentStatus, RenewalState,
    DBEmployeeDocument, DBDocumentAlert, DBDocumentAuditLog,
    EmployeeDocumentCreate, EmployeeDocumentResponse
)
from wps_backend.document_vault import (
    encrypt_file_data, decrypt_file_data, compute_document_status,
    get_employee_compliance_status, log_document_audit, calculate_fine_exposure
)
from wps_backend.gdrfa_client import verify_visa_gdrfa
from wps_backend.workflow_state import get_renewal_checklist, validate_state_transition
from fastapi import UploadFile, File, Form
from fastapi.responses import StreamingResponse
import io

# Import Worker Portal modules
from wps_backend.worker_models import (
    DBWorkerProfile, DBWorkerGrievance, DBWorkerNotification
)
from wps_backend.locales_i18n import TRANSLATIONS, arabic_numerals

# Import Regulatory Crawler modules
from wps_backend.regulatory_crawler import (
    UAE_SOURCES, parse_arabic_html,
    uae_regulations_collection, uae_enforcement_collection,
    route_compliance_query, get_next_uae_deadline, call_antigravity_claude,
    is_arabic, detect_document_language, translate_and_summarise_arabic,
    normalize_document, classify_uae_priority, crawl_regulator,
    CRAWLER_STATUS
)

# Import Emiratization modules

from wps_backend.emiratization_models import (
    JobCategory, DBEmiratiEmployee, DBEmiratizationQuota, DBEmiratiHirePipeline,
    EmiratiHirePipelineCreate, EmiratiEmployeeResponse, QuotaBreakdown, EmiratiizationReport
)
from wps_backend.emiratization_engine import (
    calculate_emiratization_status, what_if_hire, generate_nafis_report
)

# Import Gratuity modules
from wps_backend.gratuity_engine import (
    GratuityCalculator, GratuityResult, calculate_gratuity_payout,
    calculate_monthly_accrual, get_employee_jurisdiction,
    export_gratuity_report, run_monthly_gratuity_accrual
)

from wps_backend.models import (
    DBTermination, TerminationAssessRiskRequest, TerminationInitiateRequest
)
from wps_backend.termination_engine import assess_termination_risk
from wps_backend.pdf_generator import (
    generate_mohre_form_6, generate_mohre_absence_report, generate_gdrfa_visa_cancellation
)

# Create tables on application import/init

from wps_backend.database import REGIONAL_ENGINES
for r_engine in REGIONAL_ENGINES.values():
    Base.metadata.create_all(bind=r_engine)

app = FastAPI(
    title="AetherLynx WPS Compliance Automation Engine",
    description="Statutory Wage Protection System compliance and validation engine for UAE",
    version="1.0.0"
)

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi import Request

@app.middleware("http")
async def structured_logging_middleware(request: Request, call_next):
    # Clear context from any previous request in this thread/task context
    structlog.contextvars.clear_contextvars()
    
    # 1. Generate Request ID
    req_id = str(uuid.uuid4())
    
    # 2. Extract Tenant ID
    tenant_id = None
    
    # Check JWT Authorization header
    auth_header = request.headers.get("authorization") or request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        try:
            # Decode JWT payload without verifying signature (for logging context extraction only)
            decoded = jwt.decode(token, options={"verify_signature": False})
            tenant_id = decoded.get("tenantId")
        except Exception:
            pass
            
    # Check X-API-Key header
    if not tenant_id:
        api_key = request.headers.get("x-api-key") or request.headers.get("X-API-Key")
        if api_key:
            # Open a quick database session to find the tenant
            db = SessionLocal()
            try:
                tenant = db.query(DBTenant).filter(DBTenant.api_key == api_key).first()
                if tenant:
                    tenant_id = tenant.id
            except Exception:
                pass
            finally:
                db.close()

    # 3. Bind context variables
    structlog.contextvars.bind_contextvars(
        request_id=req_id,
        endpoint=request.url.path,
        method=request.method,
    )
    if tenant_id:
        structlog.contextvars.bind_contextvars(tenant_id=tenant_id)

    # 4. Process Request
    start_time = time.time()
    try:
        response = await call_next(request)
        latency = time.time() - start_time
        
        # Bind status and latency
        structlog.contextvars.bind_contextvars(
            status_code=response.status_code,
            latency=round(latency, 4)
        )
        logger.info("request_completed")
        return response
    except Exception as e:
        latency = time.time() - start_time
        structlog.contextvars.bind_contextvars(
            status_code=500,
            latency=round(latency, 4)
        )
        logger.exception("request_failed", error=str(e))
        raise e
    finally:
        # Prevent context bleed
        structlog.contextvars.clear_contextvars()

@app.get("/health", status_code=status.HTTP_200_OK)
def health_check(db: Session = Depends(get_db)):
    try:
        # Check DB connectivity
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        logger.error("Health check failed", error=str(e))
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection failed"
        )

@app.get("/ready", status_code=status.HTTP_200_OK)
def ready_check():
    # Readiness check for container orchestration
    return {"status": "ready"}

# Seed default alert config if empty
@app.on_event("startup")
def startup_populate():
    db = next(get_db())
    config = db.query(DBAlertConfiguration).filter(DBAlertConfiguration.id == "global").first()
    if not config:
        config = DBAlertConfiguration(
            id="global",
            alert_day_7=True,
            alert_day_9=True,
            channels=["EMAIL", "WHATSAPP", "SLACK"],
            recipients=["compliance@aetherlynx.com"]
        )
        db.add(config)
        db.commit()

    # Backfill pre-existing tenants and users from default database into global registry
    from wps_backend.database import GlobalSessionLocal, DBGlobalUserMapping, DBGlobalTenantMapping, REGIONAL_SESSIONS
    global_db = GlobalSessionLocal()
    try:
        # Get existing tenants from default region database
        existing_tenants = db.query(DBTenant).all()
        for t in existing_tenants:
            # Check if this tenant is mapped in global registry
            t_map = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.api_key == t.api_key).first()
            if not t_map:
                new_t_map = DBGlobalTenantMapping(
                    api_key=t.api_key,
                    tenant_id=t.id,
                    region="me-central-1"  # Default region
                )
                global_db.add(new_t_map)
                logger.info("backfilled_global_tenant_mapping", api_key=t.api_key, tenant_id=t.id, region="me-central-1")
        
        # Get existing users from default region database
        existing_users = db.query(DBUser).all()
        for u in existing_users:
            # Check if this user is mapped in global registry
            u_map = global_db.query(DBGlobalUserMapping).filter(DBGlobalUserMapping.email == u.email).first()
            if not u_map:
                new_u_map = DBGlobalUserMapping(
                    email=u.email,
                    tenant_id=u.tenant_id,
                    region="me-central-1"  # Default region
                )
                global_db.add(new_u_map)
                logger.info("backfilled_global_user_mapping", email=u.email, tenant_id=u.tenant_id, region="me-central-1")
                
        global_db.commit()
    except Exception as e:
        logger.warning("failed_to_backfill_global_registry", error=str(e))
        global_db.rollback()
    finally:
        global_db.close()

    # Seed leave types and holidays across all regional databases
    for r_name, r_sessionmaker in REGIONAL_SESSIONS.items():
        r_db = r_sessionmaker()
        try:
            annual = r_db.query(DBLeaveType).filter(DBLeaveType.name == "Annual Leave").first()
            if not annual:
                annual = DBLeaveType(
                    id=str(uuid.uuid4()),
                    name="Annual Leave",
                    annual_entitlement_days=30 if r_name == "me-central-1" else (24 if r_name == "ap-south-1" else 25),
                    is_paid=True,
                    region=r_name
                )
                r_db.add(annual)
            
            sick = r_db.query(DBLeaveType).filter(DBLeaveType.name == "Sick Leave").first()
            if not sick:
                sick = DBLeaveType(
                    id=str(uuid.uuid4()),
                    name="Sick Leave",
                    annual_entitlement_days=90 if r_name == "me-central-1" else (15 if r_name == "ap-south-1" else 30),
                    is_paid=True,
                    region=r_name
                )
                r_db.add(sick)

            if r_name == "me-central-1":
                holidays = [
                    ("UAE National Day", date(2026, 12, 2), None),
                    ("Eid Al Fitr", date(2026, 3, 30), None),
                    ("Dubai Special Holiday", date(2026, 5, 1), "Dubai"),
                    ("Abu Dhabi Special Holiday", date(2026, 5, 2), "Abu Dhabi"),
                ]
            elif r_name == "ap-south-1":
                holidays = [
                    ("Independence Day", date(2026, 8, 15), None),
                    ("Republic Day", date(2026, 1, 26), None),
                ]
            else:
                holidays = [
                    ("New Year's Day", date(2026, 1, 1), None),
                    ("Christmas Day", date(2026, 12, 25), None),
                ]

            for h_name, h_date, h_emirate in holidays:
                exists = r_db.query(DBPublicHoliday).filter(
                    DBPublicHoliday.name == h_name,
                    DBPublicHoliday.date == h_date
                ).first()
                if not exists:
                    new_h = DBPublicHoliday(
                        id=str(uuid.uuid4()),
                        region=r_name,
                        emirate=h_emirate,
                        date=h_date,
                        name=h_name
                    )
                    r_db.add(new_h)
            r_db.commit()
        except Exception as e:
            logger.warning(f"Failed to seed database for region {r_name}: {str(e)}")
            r_db.rollback()
        finally:
            r_db.close()

# --- Audit Logging Helper ---
def log_audit_event(run_id: str, action: str, performed_by: str, db: Session, payload: dict = None):
    audit = DBAuditTrail(
        run_id=run_id,
        action=action,
        performed_by=performed_by,
        timestamp=datetime.utcnow(),
        payload=payload
    )
    db.add(audit)
    db.commit()

# --- Endpoints ---

@app.post("/api/v1/wps/employee/create", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_employee(emp_data: dict, db: Session = Depends(get_db)):
    """Helper to populate mock employees for testing."""
    emp_id = str(uuid.uuid4())
    db_emp = DBEmployee(
        id=emp_id,
        mohre_labour_card_number=emp_data.get("mohre_labour_card_number"),
        full_name_en=emp_data["full_name_en"],
        full_name_ar=emp_data["full_name_ar"],
        bank_code=emp_data["bank_code"],
        iban=emp_data["iban"],
        basic_salary_aed=Decimal(emp_data["basic_salary_aed"]),
        housing_allowance_aed=Decimal(emp_data["housing_allowance_aed"]),
        visa_expiry=datetime.strptime(emp_data["visa_expiry"], "%Y-%m-%d").date(),
        labour_card_expiry=datetime.strptime(emp_data["labour_card_expiry"], "%Y-%m-%d").date(),
        emirates_id_expiry=datetime.strptime(emp_data["emirates_id_expiry"], "%Y-%m-%d").date(),
        employment_status=EmploymentStatus(emp_data.get("employment_status", "ACTIVE")),
        nationality=emp_data["nationality"],
        job_title_en=emp_data["job_title_en"],
        job_title_ar=emp_data["job_title_ar"],
        department=emp_data["department"],
        hire_date=datetime.strptime(emp_data["hire_date"], "%Y-%m-%d").date(),
        termination_date=datetime.strptime(emp_data["termination_date"], "%Y-%m-%d").date() if emp_data.get("termination_date") else None,
        dependants=emp_data.get("dependants")
    )
    db.add(db_emp)
    db.commit()

    # Create "Insurance Required" task for HR
    from wps_backend.models import DBInsuranceTask
    due_date = db_emp.hire_date + timedelta(days=30)
    task = DBInsuranceTask(
        employee_id=emp_id,
        task_name="Insurance Required",
        status="PENDING",
        due_date=due_date,
        created_at=datetime.utcnow()
    )
    db.add(task)
    db.commit()

    return {"id": emp_id, "status": "created"}



@app.post("/api/v1/wps/payroll-run/create", response_model=dict)
def create_payroll_run(payload: PayrollRunCreate, db: Session = Depends(get_db)):
    run_id = str(uuid.uuid4())
    total_amount = Decimal("0.00")
    
    # Verify employee IDs exist
    valid_lines = []
    for emp_id in payload.employees:
        emp = db.query(DBEmployee).filter(DBEmployee.id == emp_id).first()
        if not emp:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail=f"WPS-404: Employee {emp_id} not found"
            )
        transfer_amt = emp.total_contracted_salary_aed
        total_amount += transfer_amt
        
        line = DBWPSPayrollLine(
            id=str(uuid.uuid4()),
            run_id=run_id,
            employee_id=emp.id,
            transfer_amount_aed=transfer_amt,
            payment_date=payload.payment_date,
            validation_status=ValidationStatus.VALID
        )
        valid_lines.append(line)

    db_run = DBWPSPayrollRun(
        id=run_id,
        run_month=payload.run_month,
        generated_at=datetime.utcnow(),
        status=PayrollRunStatus.DRAFT,
        total_employees=len(payload.employees),
        total_amount_aed=total_amount,
        error_count=0,
        warning_count=0
    )
    
    db.add(db_run)
    for l in valid_lines:
        db.add(l)
    db.commit()

    log_audit_event(
        run_id=run_id, 
        action="CREATE_PAYROLL_RUN", 
        performed_by="system_admin", 
        db=db, 
        payload={"employee_count": len(payload.employees), "run_month": payload.run_month}
    )

    return {
        "run_id": run_id,
        "employee_count": len(payload.employees),
        "estimated_total_aed": f"AED {total_amount:,.2f}"
    }


@app.post("/api/v1/wps/payroll-run/{run_id}/validate", response_model=dict)
def validate_run(run_id: str, db: Session = Depends(get_db)):
    run = db.query(DBWPSPayrollRun).filter(DBWPSPayrollRun.id == run_id).first()
    if not run:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="WPS-404: Payroll run not found"
        )
    
    # Run the 12 checks
    errors = validate_payroll_run(run_id, db)
    
    blocking_errors = [e for e in errors if e.severity == ErrorSeverity.BLOCKING]
    warnings = [e for e in errors if e.severity == ErrorSeverity.WARNING]
    
    # Update DB run metrics
    run.error_count = len(blocking_errors)
    run.warning_count = len(warnings)
    run.status = PayrollRunStatus.VALIDATED if len(blocking_errors) == 0 else PayrollRunStatus.DRAFT
    
    # Map back to lines
    lines = db.query(DBWPSPayrollLine).filter(DBWPSPayrollLine.run_id == run_id).all()
    for line in lines:
        line_errors = [e for e in errors if e.employee_id == line.employee_id]
        if any(e.severity == ErrorSeverity.BLOCKING for e in line_errors):
            line.validation_status = ValidationStatus.BLOCKED
        elif any(e.severity == ErrorSeverity.WARNING for e in line_errors):
            line.validation_status = ValidationStatus.WARNING
        else:
            line.validation_status = ValidationStatus.VALID
        
        line.validation_errors = [e.dict() for e in line_errors]
        
    db.commit()
    
    log_audit_event(
        run_id=run_id, 
        action="VALIDATE_PAYROLL_RUN", 
        performed_by="system_admin", 
        db=db, 
        payload={"blocking": len(blocking_errors), "warnings": len(warnings)}
    )

    return {
        "blocking_errors": len(blocking_errors),
        "warnings": len(warnings),
        "errors": errors,
        "is_submittable": len(blocking_errors) == 0
    }


@app.post("/api/v1/wps/payroll-run/{run_id}/generate-sif", response_model=dict)
def generate_sif(run_id: str, db: Session = Depends(get_db)):
    run = db.query(DBWPSPayrollRun).filter(DBWPSPayrollRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="WPS-404: Payroll run not found")
        
    if run.status == PayrollRunStatus.DRAFT:
        # Re-run validation checks to ensure safety
        errors = validate_payroll_run(run_id, db)
        blocking = [e for e in errors if e.severity == ErrorSeverity.BLOCKING]
        if len(blocking) > 0:
            raise HTTPException(
                status_code=400, 
                detail="WPS-400: SIF generation blocked. Run contains unresolved blocking errors."
            )
            
    # Generate SIF fixed width file
    sif_content, errors = generate_sif_file(run_id, db)
    
    filename = f"WPS_{run.run_month.replace('-', '')}_{run.id[:8]}.sif"
    total_amount_fils = sum(to_fils(Decimal(line.transfer_amount_aed)) for line in run.lines)
    checksum = str(total_amount_fils % 999999999).zfill(9)

    log_audit_event(
        run_id=run_id, 
        action="GENERATE_SIF", 
        performed_by="system_admin", 
        db=db, 
        payload={"filename": filename}
    )

    return {
        "sif_content": sif_content,
        "filename": filename,
        "checksum": checksum,
        "total_lines": len(run.lines) + 2 # include header + trailer
    }


@app.post("/api/v1/wps/payroll-run/{run_id}/submit/{bank_code}", response_model=dict)
async def submit_payroll_run(run_id: str, bank_code: str, db: Session = Depends(get_db)):
    run = db.query(DBWPSPayrollRun).filter(DBWPSPayrollRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="WPS-404: Payroll run not found")
        
    # Validation check to prevent invalid submission
    errors = validate_payroll_run(run_id, db)
    blocking = [e for e in errors if e.severity == ErrorSeverity.BLOCKING]
    if len(blocking) > 0:
        raise HTTPException(
            status_code=400, 
            detail="WPS-400: Submission rejected. Resolve blocking errors before bank dispatch."
        )

    # Simulating Bank API Transfer Gateway Call
    bank_reference = f"WPS-SUB-{uuid.uuid4().hex[:12].upper()}"
    run.status = PayrollRunStatus.CONFIRMED
    run.submitted_at = datetime.utcnow()
    run.bank_submission_reference = bank_reference
    
    for idx, line in enumerate(run.lines):
        line.wps_reference_number = f"{bank_reference}-{idx+1:04d}"

    db.commit()

    log_audit_event(
        run_id=run_id, 
        action="BANK_SUBMIT_SUCCESS", 
        performed_by="system_admin", 
        db=db, 
        payload={"bank_code": bank_code, "reference": bank_reference}
    )

    return {
        "submission_status": "CONFIRMED",
        "wps_reference": bank_reference,
        "submitted_at": run.submitted_at,
        "total_amount_aed": f"AED {run.total_amount_aed:,.2f}"
    }


@app.get("/api/v1/wps/compliance-status", response_model=dict)
def get_compliance_status(db: Session = Depends(get_db)):
    # Calculate days until MOHRE penalty deadline (10th of following month)
    today = date.today()
    if today.month == 12:
        next_month_start = date(today.year + 1, 1, 1)
    else:
        next_month_start = date(today.year, today.month + 1, 1)
        
    deadline = date(next_month_start.year, next_month_start.month, 10)
    days_remaining = (deadline - today).days

    # Exposure calculation
    active_employees_count = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).count()
    fine_exposure = active_employees_count * 1000
    
    last_run = db.query(DBWPSPayrollRun).order_by(DBWPSPayrollRun.generated_at.desc()).first()
    last_run_status = last_run.status.value if last_run else "NO_RUNS_YET"
    
    action_required = False
    if days_remaining <= 3 and last_run_status != "CONFIRMED":
        action_required = True

    return {
        "days_until_deadline": days_remaining,
        "employees_at_risk": active_employees_count,
        "total_fine_exposure_aed": f"AED {fine_exposure:,.2f}",
        "last_run_status": last_run_status,
        "action_required": action_required
    }


@app.post("/api/v1/wps/alerts/configure", response_model=dict)
def configure_alerts(payload: AlertConfigSchema, db: Session = Depends(get_db)):
    config = db.query(DBAlertConfiguration).filter(DBAlertConfiguration.id == "global").first()
    if not config:
        config = DBAlertConfiguration(id="global")
        db.add(config)
        
    config.alert_day_7 = payload.alert_day_7
    config.alert_day_9 = payload.alert_day_9
    config.channels = payload.channels
    config.recipients = payload.recipients
    db.commit()
    
    return {"status": "alerts configured"}


@app.get("/api/v1/wps/audit-trail/{run_id}", response_model=List[dict])
def get_audit_trail(run_id: str, db: Session = Depends(get_db)):
    trails = db.query(DBAuditTrail).filter(DBAuditTrail.run_id == run_id).order_by(DBAuditTrail.timestamp.asc()).all()
    return [
        {
            "id": t.id,
            "action": t.action,
            "performed_by": t.performed_by,
            "timestamp": t.timestamp.isoformat(),
            "payload": t.payload
        }
        for t in trails
    ]




# --- Part 3 & 4 & 6 & 7: Document Tracker APIs ---

@app.post("/api/v1/documents/upload", response_model=EmployeeDocumentResponse)
async def upload_document(
    request: Request,
    employee_id: str = Form(...),
    document_type: DocumentType = Form(...),
    document_number: str = Form(...),
    issue_date: str = Form(...),
    expiry_date: str = Form(...),
    issuing_authority: str = Form(...),
    issuing_emirate: str = Form(...),
    notes: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Resolve tenant_id and region dynamically
    tenant_id = "default-company"
    region = "me-central-1"
    
    auth_header = request.headers.get("authorization") or request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        try:
            decoded = jwt.decode(token, options={"verify_signature": False})
            tid = decoded.get("tenantId")
            if tid:
                tenant_id = tid
                from wps_backend.database import GlobalSessionLocal, DBGlobalTenantMapping
                global_db = GlobalSessionLocal()
                try:
                    tenant_map = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.tenant_id == tid).first()
                    if tenant_map:
                        region = tenant_map.region
                    elif "region" in decoded:
                        region = decoded["region"]
                finally:
                    global_db.close()
            elif "region" in decoded:
                region = decoded["region"]
        except Exception:
            pass

    api_key = request.headers.get("x-api-key") or request.headers.get("X-API-Key")
    if api_key:
        from wps_backend.database import GlobalSessionLocal, DBGlobalTenantMapping
        global_db = GlobalSessionLocal()
        try:
            mapping = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.api_key == api_key).first()
            if mapping:
                region = mapping.region
                tenant_id = mapping.tenant_id
        except Exception:
            pass
        finally:
            global_db.close()

    # Validate document type for region
    from wps_backend.expiry_engine import validate_document_type_for_region
    validate_document_type_for_region(document_type.value, region)

    # Validate MIME type and size
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="VISA-400: File size exceeds 10MB limit.")
        
    mime = file.content_type
    if mime not in ["application/pdf", "image/jpeg", "image/png"]:
        raise HTTPException(status_code=400, detail="VISA-400: Invalid file type. PDF, JPG, PNG only.")
        
    # Check employee exists
    emp = db.query(DBEmployee).filter(DBEmployee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="VISA-404: Employee not found.")
        
    # Encrypt the file content
    encrypted_data = encrypt_file_data(contents)
    
    # Save encrypted file locally
    doc_id = str(uuid.uuid4())
    upload_dir = "./secure_vault"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{doc_id}.enc")
    with open(file_path, "wb") as f:
        f.write(encrypted_data)
        
    # Create DB document
    parsed_issue = datetime.strptime(issue_date, "%Y-%m-%d").date()
    parsed_expiry = datetime.strptime(expiry_date, "%Y-%m-%d").date()
    
    status_val = compute_document_status(parsed_expiry)
    
    db_doc = DBEmployeeDocument(
        id=doc_id,
        user_id=employee_id,
        tenant_id=tenant_id,
        region=region,
        document_type=document_type.value,
        document_number=document_number,
        issue_date=parsed_issue,
        expiry_date=parsed_expiry,
        issuing_authority=issuing_authority,
        issuing_emirate=issuing_emirate,
        status=status_val.value,
        file_path=file_path,
        file_mime_type=mime,
        gdrfa_verified=False,
        renewal_state=RenewalState.NOT_STARTED.value,
        notes=notes,
        created_by="system_admin"
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    # Audit log
    log_document_audit(doc_id, "system_admin", "UPLOAD", "127.0.0.1", db)
    
    return db_doc


@app.get("/api/v1/documents/{document_id}/download")
async def download_document(document_id: str, current_user_id: str = "system_admin", db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    # Access control: only HR admin or the employee themselves can retrieve
    # In this mock system, "system_admin" matches admin access
    if current_user_id != "system_admin" and current_user_id != doc.employee_id:
        raise HTTPException(status_code=403, detail="VISA-403: Access Denied. Insufficient permissions.")
        
    if not doc.file_path or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="VISA-404: Encrypted file missing on disk.")
        
    # Read and decrypt file
    with open(doc.file_path, "rb") as f:
        encrypted_content = f.read()
    decrypted_content = decrypt_file_data(encrypted_content)
    
    log_document_audit(document_id, current_user_id, "DOWNLOAD", "127.0.0.1", db)
    
    return StreamingResponse(io.BytesIO(decrypted_content), media_type=doc.file_mime_type)


@app.get("/api/v1/documents/{document_id}/thumbnail")
async def get_document_thumbnail(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    # For mock purposes, return a static small placeholder thumbnail
    mock_thumbnail = b"placeholder_thumbnail"
    return StreamingResponse(io.BytesIO(mock_thumbnail), media_type="image/png")


@app.delete("/api/v1/documents/{document_id}")
async def delete_document(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    # Soft delete: Update database status to CANCELLED instead of deleting files/record immediately
    doc.status = DocumentStatus.CANCELLED
    db.commit()
    
    log_document_audit(document_id, "system_admin", "DELETE", "127.0.0.1", db)
    return {"status": "success", "message": "Document record soft deleted."}


@app.get("/api/v1/documents/{document_id}/verify-gdrfa")
async def verify_visa_via_gdrfa(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    if doc.document_type != DocumentType.RESIDENCE_VISA:
        raise HTTPException(status_code=400, detail="VISA-400: Only residence visas can be verified via GDRFA.")
        
    # Call the GDRFA Client integration
    res = await verify_visa_gdrfa("N1234567", doc.document_number)
    
    doc.gdrfa_verified = (res.visa_status == "VALID")
    doc.gdrfa_last_checked = datetime.utcnow()
    db.commit()
    
    log_document_audit(document_id, "system_admin", "VERIFY", "127.0.0.1", db)
    return res


@app.post("/api/v1/documents/{document_id}/renewal/initiate")
def initiate_renewal(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    # Validate transition from current to INITIATED
    if not validate_state_transition(doc.renewal_state, RenewalState.INITIATED):
        raise HTTPException(status_code=400, detail=f"VISA-400: Invalid state transition from {doc.renewal_state.value} to INITIATED.")
        
    doc.renewal_state = RenewalState.INITIATED
    doc.renewal_initiated_date = date.today()
    doc.status = DocumentStatus.UNDER_RENEWAL
    db.commit()
    
    return {"status": "success", "renewal_state": doc.renewal_state}


@app.post("/api/v1/documents/{document_id}/renewal/update-status")
def update_renewal_status(document_id: str, next_state: RenewalState, notes: Optional[str] = None, db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    # Check transition rules
    if not validate_state_transition(doc.renewal_state, next_state):
        raise HTTPException(status_code=400, detail=f"VISA-400: Invalid state transition from {doc.renewal_state.value} to {next_state.value}.")
        
    doc.renewal_state = next_state
    if notes:
        doc.notes = notes
        
    if next_state == RenewalState.COMPLETED:
        doc.renewal_completed_date = date.today()
        doc.status = DocumentStatus.VALID
        
    db.commit()
    return {"status": "success", "renewal_state": doc.renewal_state}


@app.get("/api/v1/documents/{document_id}/renewal/checklist")
def get_document_renewal_checklist(document_id: str, db: Session = Depends(get_db)):
    doc = db.query(DBEmployeeDocument).filter(DBEmployeeDocument.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="VISA-404: Document not found.")
        
    checklist = get_renewal_checklist(doc.document_type)
    return {"document_type": doc.document_type, "checklist": checklist}



@app.get("/api/v1/documents/dashboard")
def get_documents_dashboard(db: Session = Depends(get_db)):
    total_employees = db.query(DBEmployee).count()
    
    all_docs = db.query(DBEmployeeDocument).all()
    
    fully_compliant = 0
    expiring_soon = 0
    critical = 0
    non_compliant = 0
    total_fine_exposure = Decimal("0.00")
    
    docs_by_type = {}
    employees_wps_blocked = []
    upcoming_expirations = []
    
    # Process each employee's compliance state
    employees = db.query(DBEmployee).all()
    for emp in employees:
        comp = get_employee_compliance_status(emp.id, db)
        if not comp:
            continue
            
        total_fine_exposure += Decimal(str(comp["total_fine_exposure_aed"]))
        
        if comp["overall_status"] == "compliant":
            fully_compliant += 1
        elif comp["overall_status"] == "at_risk":
            critical += 1 # Count critical/at-risk items
        else:
            non_compliant += 1
            
        if comp["wps_blocked"]:
            employees_wps_blocked.append({
                "employee_id": emp.id,
                "name": emp.full_name_en,
                "blocked_by": "EXPIRED_MANDATORY_DOC"
            })
            
    # Compile document types summary
    for doc_type in DocumentType:
        docs_by_type[doc_type.value] = {"valid": 0, "expiring": 0, "expired": 0}
        
    for doc in all_docs:
        status_val = compute_document_status(doc.expiry_date)
        days_rem = (doc.expiry_date - date.today()).days
        
        if status_val == DocumentStatus.VALID:
            docs_by_type[doc.document_type.value]["valid"] += 1
        elif status_val in [DocumentStatus.EXPIRING_SOON, DocumentStatus.CRITICAL]:
            docs_by_type[doc.document_type.value]["expiring"] += 1
            
            # Add to upcoming expirations if expiring soon (next 90 days)
            emp = db.query(DBEmployee).filter(DBEmployee.id == doc.employee_id).first()
            if emp:
                upcoming_expirations.append({
                    "employee": emp.full_name_en,
                    "document_type": doc.document_type.value,
                    "expiry_date": doc.expiry_date.isoformat(),
                    "days_remaining": days_rem
                })
        elif status_val == DocumentStatus.EXPIRED:
            docs_by_type[doc.document_type.value]["expired"] += 1
            
    # Sort upcoming expirations
    upcoming_expirations.sort(key=lambda x: x["days_remaining"])
    
    return {
        "total_employees": total_employees,
        "fully_compliant": fully_compliant,
        "expiring_soon": expiring_soon,
        "critical": critical,
        "non_compliant": non_compliant,
        "total_fine_exposure_aed": float(total_fine_exposure),
        "documents_by_type": docs_by_type,
        "employees_wps_blocked": employees_wps_blocked,
        "upcoming_expirations": upcoming_expirations[:10]
    }


# --- Part 3 & 4: Emiratization Quota APIs ---

@app.get("/api/v1/emiratization/dashboard")
def get_emiratization_dashboard(db: Session = Depends(get_db)):
    # Run calculation for 2026 Q2 (current time in context)
    report = calculate_emiratization_status("default-company", 2026, 2, db)
    
    # Fetch pipeline candidates
    pipeline = db.query(DBEmiratiHirePipeline).all()
    
    # Fetch Emirati Employees list
    emirati_employees = db.query(DBEmiratiEmployee).all()
    emirati_list = []
    for em in emirati_employees:
        emp_detail = em.employee
        if emp_detail:
            emirati_list.append({
                "employee_id": em.employee_id,
                "name": emp_detail.full_name_en,
                "job_category": em.job_category.value,
                "salary_aed": float(em.salary_aed),
                "subsidy_eligible": em.nafis_subsidy_eligible,
                "monthly_subsidy": float(em.nafis_subsidy_monthly_aed)
            })
            
    # Mock compliance trend (last 4 quarters)
    trend = [
        {"quarter": "2025-Q3", "compliance_pct": 85.0, "fine_aed": 18000.00},
        {"quarter": "2025-Q4", "compliance_pct": 90.0, "fine_aed": 12000.00},
        {"quarter": "2026-Q1", "compliance_pct": 95.0, "fine_aed": 6000.00},
        {"quarter": "2026-Q2", "compliance_pct": float(report.overall_compliance_percentage), "fine_aed": float(report.total_fine_exposure_aed)}
    ]
    
    return {
        "current_quarter": "2026-Q2",
        "overall_compliance_percentage": float(report.overall_compliance_percentage),
        "total_fine_exposure_aed": float(report.total_fine_exposure_aed),
        "total_subsidy_receivable_aed": float(report.total_subsidy_receivable_aed),
        "net_cost_aed": float(report.net_cost_aed),
        "categories": report.categories,
        "emirati_employees": emirati_list,
        "hire_pipeline": pipeline,
        "compliance_trend": trend
    }


@app.post("/api/v1/emiratization/report/generate")
def get_official_nafis_report(year: int = 2026, quarter: int = 2, db: Session = Depends(get_db)):
    xlsx_data = generate_nafis_report("default-company", year, quarter, db)
    filename = f"MOHRE_Nafis_Report_{year}_Q{quarter}.xlsx"
    return StreamingResponse(
        io.BytesIO(xlsx_data), 
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@app.post("/api/v1/emiratization/pipeline/add", response_model=dict)
def add_pipeline_candidate(payload: EmiratiHirePipelineCreate, db: Session = Depends(get_db)):
    # Check if duplicate Emirates ID
    exist = db.query(DBEmiratiHirePipeline).filter(DBEmiratiHirePipeline.emirates_id == payload.emirates_id).first()
    if exist:
        raise HTTPException(status_code=400, detail="EMRT-400: Candidate with this Emirates ID already in process.")
        
    db_pipeline = DBEmiratiHirePipeline(
        id=str(uuid.uuid4()),
        candidate_name_en=payload.candidate_name_en,
        candidate_name_ar=payload.candidate_name_ar,
        emirates_id=payload.emirates_id,
        target_job_category=payload.target_job_category,
        target_salary_aed=payload.target_salary_aed,
        nafis_registration_confirmed=payload.nafis_registration_confirmed,
        interview_stage=payload.interview_stage,
        target_start_date=payload.target_start_date,
        quota_gap_this_would_fill=payload.quota_gap_this_would_fill,
        recruiter_notes=payload.recruiter_notes
    )
    db.add(db_pipeline)
    db.commit()
    
    return {"status": "success", "candidate_id": db_pipeline.id}


@app.get("/api/v1/emiratization/what-if")
def check_what_if_compliance(category: JobCategory, additional_hires: int = 1, db: Session = Depends(get_db)):
    res = what_if_hire("default-company", category, additional_hires, db)
    return res


@app.get("/api/v1/emiratization/subsidies/calculate")
def calculate_subsidies(db: Session = Depends(get_db)):
    emirati_employees = db.query(DBEmiratiEmployee).all()
    details = []
    total_eligible_subsidies = Decimal("0.00")
    
    for em in emirati_employees:
        emp_detail = em.employee
        if em.nafis_subsidy_eligible and emp_detail:
            # Nafis incentive details: Salary Subsidy + Social Security Offset
            social_sec_offset = Decimal("1500.00")
            monthly_subsidy = Decimal(em.nafis_subsidy_monthly_aed)
            total_monthly = monthly_subsidy + social_sec_offset
            
            details.append({
                "employee_id": em.employee_id,
                "name": emp_detail.full_name_en,
                "salary_subsidy": float(monthly_subsidy),
                "social_security_offset": float(social_sec_offset),
                "total_monthly_incentives": float(total_monthly)
            })
            total_eligible_subsidies += total_monthly
            
    return {
        "total_monthly_claims_aed": float(total_eligible_subsidies),
        "total_quarterly_claims_aed": float(total_eligible_subsidies * 3),
        "breakdown": details
    }



# --- Background Daily Deadline Alerts ---
def check_daily_wps_alerts():
    db = SessionLocal()
    try:
        config = db.query(DBAlertConfiguration).filter(DBAlertConfiguration.id == "global").first()
        if not config:
            return
            
        today = date.today()
        # Active workers at risk
        active_count = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).count()
        fine_exposure = active_count * 1000
        
        msg = None
        if today.day == 7 and config.alert_day_7:
            msg = "WPS Deadline Warning: 3 days remaining until penalty gates open."
        elif today.day == 9 and config.alert_day_9:
            msg = f"URGENT: WPS submission due tomorrow. AED {fine_exposure:,.2f} at risk."
        elif today.day == 10:
            msg = "CRITICAL: WPS deadline today. Submit immediately to avoid immediate penalties."
        if msg:
            logger.info("alert_dispatch_triggered", action="wps_alert_dispatch", message=msg)
            for channel in config.channels:
                logger.info("alert_dispatched", action="wps_alert_channel", channel=channel, recipients=config.recipients)
                
        # Run UAE document expiry alerts scanning
        from wps_backend.alert_scheduler import process_and_dispatch_alerts
        process_and_dispatch_alerts(db, today)
        
        # --- Part 6: Emiratization Alerts ---
        # Get Q2 Emiratization target totals
        emiratization_rep = calculate_emiratization_status("default-company", today.year, 2, db)
        shortfall_count = sum(cat.shortfall for cat in emiratization_rep.categories)
        total_fine_exp = emiratization_rep.total_fine_exposure_aed
        
        # Monthly compliance snapshot to CHRO & CFO (e.g. 1st of every month)
        if today.day == 1:
            logger.info("emiratization_monthly_notice", action="emiratization_notice", overall_compliance_percentage=emiratization_rep.overall_compliance_percentage, shortfall=shortfall_count)
            
        # Quarterly Alert (last 30 days of quarter - check if June, Sep, Dec, Mar)
        if today.month in [3, 6, 9, 12] and today.day == 1 and shortfall_count > 0:
            logger.info("emiratization_quarterly_warning", action="emiratization_quarterly", shortfall=shortfall_count)
            
        # Weekly when non-compliant: (e.g. every Monday, or using day of week calculation)
        if today.weekday() == 0 and shortfall_count > 0:
            # Calculate weeks until end of quarter
            # Q2 ends June 30
            q_end = date(today.year, 6, 30)
            weeks_remaining = max(1, (q_end - today).days // 7)
            logger.info("emiratization_weekly_warning", action="emiratization_weekly", weeks_remaining=weeks_remaining, fine_exposure_aed=float(total_fine_exp))
    finally:
        db.close()

def check_document_expiry_job():
    from wps_backend.database import REGIONAL_SESSIONS, GlobalSessionLocal, DBGlobalTenantMapping
    from wps_backend.expiry_engine import check_expiring_documents
    from wps_backend.document_vault import compute_document_status
    
    global_db = GlobalSessionLocal()
    try:
        tenants = global_db.query(DBGlobalTenantMapping).all()
        from collections import defaultdict
        tenants_by_region = defaultdict(list)
        for t in tenants:
            tenants_by_region[t.region].append(t.tenant_id)
    except Exception as e:
        logger.exception("document_expiry_job_failed_to_load_tenants", error=str(e))
        return
    finally:
        global_db.close()
        
    today = date.today()
    
    for region, tenant_ids in tenants_by_region.items():
        session_maker = REGIONAL_SESSIONS.get(region)
        if not session_maker:
            continue
        db = session_maker()
        try:
            for tenant_id in tenant_ids:
                expiring = check_expiring_documents(db, tenant_id, region=region, current_date=today)
                for doc, urgency, days_remaining in expiring:
                    # Sync stored status column to prevent drift
                    new_status = compute_document_status(doc.expiry_date, today)
                    if doc.status != new_status.value:
                        doc.status = new_status.value
                        db.commit()
                        
                    if urgency == "critical":
                        doc_type_str = getattr(doc.document_type, "value", str(doc.document_type))
                        msg = f"CRITICAL DOCUMENT EXPIRY: Document {doc_type_str} (ID: {doc.id}) for user {doc.user_id} in region {region} is expiring in {days_remaining} days."
                        logger.critical("document_expiry_warning", action="document_expiry_check", message=msg, doc_id=doc.id, user_id=doc.user_id, region=region, tenant_id=tenant_id)
                        
                        sentry_dsn = os.getenv("SENTRY_DSN")
                        if sentry_dsn:
                            from sentry_sdk import capture_message
                            capture_message(msg, level="warning")
        except Exception as e:
            logger.exception("document_expiry_job_failed_for_region", error=str(e), region=region)
            db.rollback()
        finally:
            db.close()

def check_audit_log_integrity_job():
    from wps_backend.database import REGIONAL_SESSIONS
    for region, session_maker in REGIONAL_SESSIONS.items():
        db = session_maker()
        try:
            from wps_backend.audit import verify_audit_chain
            is_valid, broken_id = verify_audit_chain(db)
            if not is_valid:
                logger.critical("audit_chain_tampered", action="verify_audit_chain", message=f"WORM audit log integrity verification failed in region {region}. Chain broken at log ID: {broken_id}", broken_at_id=broken_id, region=region)
                sentry_dsn = os.getenv("SENTRY_DSN")
                if sentry_dsn:
                    from sentry_sdk import capture_message
                    capture_message(f"WORM audit log integrity verification failed in region {region}. Chain broken at log ID: {broken_id}", level="fatal")
            else:
                logger.info("audit_chain_verified", action="verify_audit_chain", message=f"WORM audit log integrity verification passed in region {region}.", region=region)
        except Exception as e:
            logger.exception("audit_chain_verification_job_failed", error=str(e), region=region)
        finally:
            db.close()

# Start background cron at 8am UAE time (UTC+4 -> 4am UTC)
# Alert scheduler runs daily at 7 AM UAE time (3 AM UTC)
scheduler = BackgroundScheduler()
scheduler.add_job(check_daily_wps_alerts, 'cron', hour=3, minute=0) # Changed to 3am UTC (7am UAE time)
scheduler.add_job(check_document_expiry_job, 'cron', hour=3, minute=0)

# Schedule WORM audit log integrity check every N minutes (configurable via env var, defaults to 10 minutes)
audit_interval_mins = int(os.getenv("AUDIT_CHECK_INTERVAL_MINS", "10"))
scheduler.add_job(check_audit_log_integrity_job, 'interval', minutes=audit_interval_mins)

scheduler.start()


# --- Part 2 & 3: Migrant Worker Self-Service Portal APIs ---

@app.post("/api/v1/worker/auth/login")
def worker_pin_login(emirates_id: str, pin: str, db: Session = Depends(get_db)):
    profile = db.query(DBWorkerProfile).filter(DBWorkerProfile.emirates_id == emirates_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="WORKER-404: Emirates ID not found in portal registries.")
        
    if profile.is_locked:
        raise HTTPException(status_code=403, detail="WORKER-403: Account locked due to 5 consecutive failed PIN attempts.")
        
    # Check PIN
    # In production, check bcrypt hash. In this mock code, we compare directly.
    if profile.pin_hash == pin:
        profile.failed_attempts = 0
        db.commit()
        return {
            "status": "authenticated",
            "token": f"mock-jwt-token-for-worker-{profile.id}",
            "locale": profile.language_preference
        }
    else:
        profile.failed_attempts += 1
        if profile.failed_attempts >= 5:
            profile.is_locked = True
            db.commit()
            logger.warning("worker_lockout", action="lockout", message="Worker account locked after 5 failed attempts")
            raise HTTPException(status_code=403, detail="WORKER-403: Incorrect PIN. Account is now locked. HR notified.")
        db.commit()
        raise HTTPException(status_code=400, detail=f"WORKER-400: Incorrect PIN. {5 - profile.failed_attempts} attempts remaining.")


@app.get("/api/v1/worker/profile")
def get_worker_profile(worker_id: str, db: Session = Depends(get_db)):
    profile = db.query(DBWorkerProfile).filter(DBWorkerProfile.id == worker_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="WORKER-404: Worker profile not found.")
        
    emp = profile.employee
    return {
        "worker_id": profile.id,
        "name_en": emp.full_name_en,
        "name_ar": emp.full_name_ar,
        "emirates_id": profile.emirates_id,
        "language_preference": profile.language_preference,
        "job_title_en": emp.job_title_en,
        "department": emp.department,
        "employer_name": "AETHERLYNX TECHNOLOGIES L.L.C"
    }


@app.get("/api/v1/worker/salary-slips")
def get_worker_salary_slips(worker_id: str, db: Session = Depends(get_db)):
    profile = db.query(DBWorkerProfile).filter(DBWorkerProfile.id == worker_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="WORKER-404: Worker profile not found.")
        
    # Query payroll lines for this employee
    lines = db.query(DBWPSPayrollLine).filter(DBWPSPayrollLine.employee_id == profile.employee_id).all()
    slips = []
    
    for l in lines:
        run = l.run
        # Clean plain language message
        lang = profile.language_preference
        msg = f"Your salary for {run.run_month}: AED {l.transfer_amount_aed:,.2f}"
        if lang in ["ar", "ar-AE"]:
            amt_ar = arabic_numerals(f"{l.transfer_amount_aed:,.2f}", "ar")
            msg = f"راتبك لشهر {run.run_month}: د.إ {amt_ar}"
            
        slips.append({
            "month": run.run_month,
            "basic_salary_aed": float(profile.employee.basic_salary_aed),
            "allowance_aed": float(profile.employee.housing_allowance_aed),
            "net_pay_aed": float(l.transfer_amount_aed),
            "payment_date": l.payment_date.isoformat(),
            "wps_reference": l.wps_reference_number or "PENDING",
            "message": msg
        })
        
    return slips


@app.post("/api/v1/worker/grievances")
def submit_grievance(
    worker_id: str,
    category: str,
    description: str,
    preferred_contact: str,
    is_anonymous: bool,
    db: Session = Depends(get_db)
):
    if len(description) < 50:
        raise HTTPException(status_code=400, detail="WORKER-400: Description must be at least 50 characters.")
        
    # Generate MOHRE sequence reference number
    ref = f"GRV-{datetime.now().strftime('%Y%m')}-{uuid.uuid4().hex[:6].upper()}"
    
    # Check escalation category
    # Categories: "Passport withheld by employer" or "Verbal or physical abuse"
    escalate = False
    if category in ["Passport withheld by employer", "Verbal or physical abuse", "passport_withheld", "physical_abuse"]:
        escalate = True
        logger.warning(f"CRITICAL ESCALATION: Grievance {ref} triggers direct CEO Alert: Category: {category}.")
        
    grievance = DBWorkerGrievance(
        id=str(uuid.uuid4()),
        worker_id=worker_id,
        category=category,
        description=description,
        preferred_contact=preferred_contact,
        is_anonymous=is_anonymous,
        reference_number=ref,
        status="PENDING",
        created_at=datetime.utcnow(),
        ip_address="127.0.0.1",
        escalated=escalate
    )
    db.add(grievance)
    db.commit()
    
    return {
        "status": "submitted",
        "reference_number": ref,
        "expected_response_days": 3,
        "mohre_hotline": "800 60",
        "escalated": escalate
    }


@app.get("/api/v1/worker/grievances")
def list_grievances(worker_id: str, db: Session = Depends(get_db)):
    items = db.query(DBWorkerGrievance).filter(DBWorkerGrievance.worker_id == worker_id).all()
    return items


@app.get("/api/v1/worker/notifications")
def get_worker_notifications(worker_id: str, db: Session = Depends(get_db)):
    items = db.query(DBWorkerNotification).filter(
        DBWorkerNotification.worker_id == worker_id
    ).order_by(DBWorkerNotification.created_at.desc()).all()
    return items


# --- UAE Regulatory Crawler & Copilot Endpoints ---
from pydantic import BaseModel

class CopilotQueryRequest(BaseModel):
    query: str

@app.get("/api/v1/admin/crawler-status")
def get_crawler_status():
    return CRAWLER_STATUS

@app.post("/api/v1/admin/refresh")
async def admin_refresh(force: bool = False):
    # Crawl the UAE sources live
    indexed_count = 0
    crawled_docs = []
    
    for src in UAE_SOURCES:
        raw_docs = await crawl_regulator(src, force=force)
        for rd in raw_docs:
            normalized = await process_and_index_document(rd, src)
            if normalized:
                crawled_docs.append(normalized)
                indexed_count += 1
                
    enforcement_samples = [
        {
            "id": "enf-001",
            "document": "DFSA Final Notice: Penalty of AED 150,000 imposed on Firm X for AML compliance failures.",
            "metadata": {
                "case_reference": "DFSA-2026-001",
                "respondent_category": "Financial Firm",
                "penalty_amount_aed": 150000.00,
                "violation_type": "AML / CFT",
                "outcome_date": "2026-05-10",
                "mitigating_factors": "Cooperated fully with DFSA investigation",
                "reviewed": False,
                "reviewed_by": None,
                "reviewed_at": None
            }
        },
        {
            "id": "enf-002",
            "document": "CBUAE Enforcement Order: Fine of AED 500,000 for Wage Protection System (WPS) violation.",
            "metadata": {
                "case_reference": "CBUAE-WPS-2026",
                "respondent_category": "Retail Bank",
                "penalty_amount_aed": 500000.00,
                "violation_type": "WPS Non-Compliance",
                "outcome_date": "2026-06-01",
                "mitigating_factors": "Remediated payroll system error",
                "reviewed": False,
                "reviewed_by": None,
                "reviewed_at": None
            }
        }
    ]
    for sample in enforcement_samples:
        uae_enforcement_collection.add(
            ids=[sample["id"]],
            documents=[sample["document"]],
            metadatas=[sample["metadata"]]
        )

    return {
        "status": "success",
        "indexed_count": indexed_count,
        "enforcement_count": len(enforcement_samples)
    }

async def process_and_index_document(raw_doc, source: dict) -> dict:
    doc_id = f"reg-{source['id']}-{abs(hash(raw_doc.title)) % 10000000}"
    
    existing = uae_regulations_collection.get([doc_id])
    if existing and len(existing["ids"]) > 0:
        meta = existing["metadatas"][0]
        if meta.get("is_arabic_translated"):
            return {
                "id": doc_id,
                "title": meta.get("translated_title", raw_doc.title),
                "summary": existing["documents"][0],
                "fullText": raw_doc.full_text,
                "sourceUrl": raw_doc.link or source["url"],
                "regulator": source["code"],
                "jurisdiction": source["jurisdiction"],
                "publishedDate": raw_doc.published_date,
                "priority": meta.get("priority", "medium"),
                "category": source.get("categories", ["general"])[0],
                "keywords": meta.get("keywords", []),
                "reviewed": meta.get("reviewed", False),
                "reviewed_by": meta.get("reviewed_by"),
                "reviewed_at": meta.get("reviewed_at")
            }
            
    translated_title = raw_doc.title
    summary = raw_doc.summary
    priority = classify_uae_priority(raw_doc.full_text)
    is_translated = False
    summary_gen_at = None
    
    if raw_doc.language == "ar":
        try:
            translation = await translate_and_summarise_arabic(raw_doc.full_text, source)
            translated_title = translation.get("title", raw_doc.title)
            summary = translation.get("summary", raw_doc.summary)
            priority = translation.get("urgency", priority).lower()
            is_translated = True
            summary_gen_at = datetime.now().isoformat()
        except Exception as e:
            logger.error(f"Failed to translate document: {e}")
            from wps_backend.models import DBPendingRegulatoryReview
            from wps_backend.database import SessionLocal
            db = SessionLocal()
            try:
                review_entry = DBPendingRegulatoryReview(
                    raw_text=raw_doc.full_text,
                    source_regulator=source["code"],
                    error_message=str(e),
                    status="pending_review"
                )
                db.add(review_entry)
                db.commit()
            except Exception as db_err:
                logger.error(f"Failed to save pending regulatory review to DB: {db_err}")
                db.rollback()
            finally:
                db.close()
            return None
            
    metadata = {
        "regulator_code": source["code"],
        "jurisdiction": source["jurisdiction"],
        "language": raw_doc.language,
        "category": source.get("categories", ["general"])[0],
        "is_arabic_translated": is_translated,
        "arabic_summary_generated_at": summary_gen_at,
        "translated_title": translated_title,
        "priority": priority,
        "keywords": list(source.get("categories", [])),
        "sourceUrl": raw_doc.link or source["url"],
        "publishedDate": raw_doc.published_date,
        "reviewed": False,
        "reviewed_by": None,
        "reviewed_at": None
    }
    
    uae_regulations_collection.add(
        ids=[doc_id],
        documents=[summary],
        metadatas=[metadata]
    )
    
    return {
        "id": doc_id,
        "title": translated_title,
        "summary": summary,
        "fullText": raw_doc.full_text,
        "sourceUrl": raw_doc.link or source["url"],
        "regulator": source["code"],
        "jurisdiction": source["jurisdiction"],
        "publishedDate": raw_doc.published_date,
        "priority": priority,
        "category": source.get("categories", ["general"])[0],
        "keywords": list(source.get("categories", [])),
        "reviewed": False,
        "reviewed_by": None,
        "reviewed_at": None
    }

@app.get("/api/v1/regulations/feed")
async def get_regulations_feed():
    if not uae_regulations_collection.store:
        await admin_refresh()
        
    feed_docs = []
    for item in uae_regulations_collection.store:
        meta = item["metadata"]
        feed_docs.append({
            "id": item["id"],
            "title": meta.get("translated_title", item["id"]),
            "summary": item["document"],
            "fullText": item["document"],
            "sourceUrl": meta.get("sourceUrl", "https://www.centralbank.ae"),
            "regulator": meta.get("regulator_code", "UAE"),
            "jurisdiction": meta.get("jurisdiction", "uae"),
            "publishedDate": meta.get("publishedDate", "2026-06-14"),
            "priority": meta.get("priority", "medium"),
            "category": meta.get("category", "general"),
            "keywords": meta.get("keywords", []),
            "reviewed": meta.get("reviewed", False),
            "reviewed_by": meta.get("reviewed_by"),
            "reviewed_at": meta.get("reviewed_at")
        })
    return feed_docs

@app.post("/api/v1/copilot/query")
async def copilot_query(request: CopilotQueryRequest):
    query = request.query
    collection_route = route_compliance_query(query)
    
    citations = []
    retrieved_docs = []
    
    if collection_route in ["uae_regulations", "multi_jurisdiction"]:
        reg_results = uae_regulations_collection.query([query], n_results=3)
        if reg_results["documents"] and reg_results["documents"][0]:
            retrieved_docs.extend(reg_results["documents"][0])
            for meta in reg_results["metadatas"][0]:
                code = meta.get("regulator_code")
                if code and code not in citations:
                    citations.append(code)
                    
        enf_results = uae_enforcement_collection.query([query], n_results=2)
        if enf_results["documents"] and enf_results["documents"][0]:
            retrieved_docs.extend(enf_results["documents"][0])
            citations.append("Enforcement")
    else:
        citations.append("General Regulations")
        retrieved_docs.append("General compliance regulations on digital lending and data privacy.")
        
    system_context = (
        "You are answering a compliance question about UAE regulations. "
        "The UAE has multiple regulatory jurisdictions: mainland UAE (CBUAE, MOHRE, SCA), "
        "DIFC (DFSA), ADGM (ADGM FSA), and Dubai emirate-specific (VARA, DHA, KHDA). "
        "Always specify which jurisdiction your answer applies to."
    )
    
    docs_context = "\n".join(f"- {doc}" for doc in retrieved_docs)
    
    prompt = f"""{system_context}
    
    Retrieved regulatory documents:
    {docs_context}
    
    User Query: {query}
    
    Provide a detailed compliance response.
    You must output a valid JSON object only matching this structure:
    {{
      "title": "Topic/Title of the compliance query",
      "summary": "Detailed compliance response analysis text",
      "obligations": ["specific obligation 1", "specific obligation 2", ...],
      "effective_date": "YYYY-MM-DD or N/A",
      "fine_aed": float (fine amount in AED, or 0.0 if none),
      "urgency": "CRITICAL, HIGH, MEDIUM, or LOW"
    }}
    
    Respond ONLY with this JSON object. Do not include markdown code blocks, backticks, or any introductory/concluding text."""
    
    try:
        model = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")
        raw_response = await call_antigravity_claude(prompt, model=model, max_tokens=800)
        from wps_backend.regulatory_crawler import extract_json_from_response
        clean_json = extract_json_from_response(raw_response)
        resp_data = json.loads(clean_json)
        answer = (
            f"Based on the regulatory sources, here is the analysis:\n\n"
            f"**Title/Topic**: {resp_data.get('title')}\n"
            f"**Summary**: {resp_data.get('summary')}\n"
            f"**Obligations**:\n" + "\n".join(f"- {o}" for o in resp_data.get("obligations", [])) + "\n"
            f"**Effective Date**: {resp_data.get('effective_date')}\n"
            f"**Fines**: AED {resp_data.get('fine_aed'):,}\n"
            f"**Urgency**: {resp_data.get('urgency')}"
        )
    except Exception:
        answer = f"According to the available regulations: {retrieved_docs[0] if retrieved_docs else 'No specific details found.'}"
        
    return {
        "answer": answer,
        "citations": citations if citations else ["General"],
        "confidence": 0.90 if collection_route in ["uae_regulations", "multi_jurisdiction"] else 0.70
    }


# --- Gratuity Calculator Endpoints ---
class GratuityCalculateRequest(BaseModel):
    employee_id: str
    termination_date: date
    termination_type: str  # 'employer_termination', 'contract_end', 'resignation', 'termination_for_cause'
    jurisdiction: Optional[str] = None

@app.post("/api/v1/gratuity/calculate")
def calculate_gratuity(payload: GratuityCalculateRequest, db: Session = Depends(get_db)):
    employee = db.query(DBEmployee).filter(DBEmployee.id == payload.employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    res = GratuityCalculator.calculate(
        employee=employee,
        termination_date=payload.termination_date,
        termination_type=payload.termination_type,
        jurisdiction=payload.jurisdiction
    )
    import dataclasses
    return dataclasses.asdict(res)

@app.get("/api/v1/gratuity/company-liability")
def get_company_gratuity_liability(as_of_date: Optional[date] = None, db: Session = Depends(get_db)):
    if as_of_date is None:
        as_of_date = date.today()
    return GratuityCalculator.calculate_company_total_liability(db, company_id="default", as_of_date=as_of_date)

@app.get("/api/v1/gratuity/employee/{id}/projection")
def get_employee_gratuity_projection(id: str, jurisdiction: Optional[str] = None, db: Session = Depends(get_db)):
    employee = db.query(DBEmployee).filter(DBEmployee.id == id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    hire_date = employee.hire_date
    basic_salary = Decimal(employee.basic_salary_aed)
    
    if jurisdiction is None:
        jurisdiction = get_employee_jurisdiction(employee)
        
    projections = {}
    intervals = {
        "year_1": (1, "1 year"),
        "year_3": (3, "3 years"),
        "year_5": (5, "5 years")
    }
    
    for key, (years, label) in intervals.items():
        proj_date = hire_date + timedelta(days=years * 365)
        # Resignation scenario
        res_res = GratuityCalculator.calculate(
            employee=employee,
            termination_date=proj_date,
            termination_type="resignation",
            jurisdiction=jurisdiction
        )
        # Employer termination scenario
        emp_res = GratuityCalculator.calculate(
            employee=employee,
            termination_date=proj_date,
            termination_type="employer_termination",
            jurisdiction=jurisdiction
        )
        projections[key] = {
            "date": proj_date.strftime("%Y-%m-%d"),
            "employer_termination_net_aed": float(emp_res.net_gratuity_aed),
            "resignation_net_aed": float(res_res.net_gratuity_aed)
        }
        
    return {
        "employee_id": employee.id,
        "employee_name": employee.full_name_en,
        "hire_date": hire_date.strftime("%Y-%m-%d"),
        "last_basic_salary_aed": float(basic_salary),
        "projections": projections
    }

@app.get("/api/v1/gratuity/export/provision-report")
def export_gratuity_provision_report(as_of_date: Optional[date] = None, db: Session = Depends(get_db)):
    if as_of_date is None:
        as_of_date = date.today()
    excel_stream = export_gratuity_report(db, as_of_date)
    return StreamingResponse(
        excel_stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=gratuity_provision_report_{as_of_date.strftime('%Y-%m-%d')}.xlsx"}
    )


# --- Labour Ban & Termination Endpoints ---

@app.post("/api/v1/termination/assess-risk", response_model=dict, tags=["Termination"])
def api_assess_termination_risk(payload: TerminationAssessRiskRequest, db: Session = Depends(get_db)):
    employee = db.query(DBEmployee).filter(DBEmployee.id == payload.employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    res = assess_termination_risk(
        employee=employee,
        termination_type=payload.termination_type,
        reason=payload.reason,
        last_working_date=payload.last_working_date,
        outstanding_salary_aed=payload.outstanding_salary_aed,
        gratuity_calculated_aed=payload.gratuity_calculated_aed,
        investigation_conducted=payload.investigation_conducted,
        notice_issued=payload.notice_issued,
        employee_responded=payload.employee_responded,
        passport_returned=payload.passport_returned
    )
    return res


@app.post("/api/v1/termination/initiate", response_model=dict, tags=["Termination"])
def api_initiate_termination(payload: TerminationInitiateRequest, db: Session = Depends(get_db)):
    employee = db.query(DBEmployee).filter(DBEmployee.id == payload.employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    assessment = assess_termination_risk(
        employee=employee,
        termination_type=payload.termination_type,
        reason=payload.reason,
        last_working_date=payload.last_working_date,
        outstanding_salary_aed=payload.outstanding_salary_aed,
        gratuity_calculated_aed=payload.gratuity_calculated_aed,
        investigation_conducted=payload.investigation_conducted,
        notice_issued=payload.notice_issued,
        employee_responded=payload.employee_responded,
        passport_returned=payload.passport_returned
    )
    
    # Mark steps completed dynamically based on request flags
    steps = assessment["required_steps"]
    for step in steps:
        step["completed"] = False
        step["completed_at"] = None
        step["fine_aed"] = 0.0
        step_action = step["action"].lower()
        if "passport" in step_action and payload.passport_returned:
            step["completed"] = True
            step["completed_at"] = date.today().isoformat()
        elif "investigation" in step_action and payload.investigation_conducted:
            step["completed"] = True
            step["completed_at"] = date.today().isoformat()
        elif "written notice of allegations" in step_action and payload.notice_issued:
            step["completed"] = True
            step["completed_at"] = date.today().isoformat()
        elif "respond in writing" in step_action and payload.employee_responded:
            step["completed"] = True
            step["completed_at"] = date.today().isoformat()
            
    db_term = DBTermination(
        employee_id=payload.employee_id,
        termination_type=payload.termination_type,
        reason=payload.reason,
        last_working_date=payload.last_working_date,
        outstanding_salary_aed=payload.outstanding_salary_aed,
        gratuity_calculated_aed=payload.gratuity_calculated_aed,
        notice_pay_aed=Decimal(str(assessment["notice_pay_aed"])),
        status="IN_PROGRESS",
        steps=steps
    )
    db.add(db_term)
    db.commit()
    db.refresh(db_term)
    
    # Update employee status to TERMINATED
    employee.employment_status = EmploymentStatus.TERMINATED
    employee.termination_date = payload.last_working_date
    db.commit()
    
    return {
        "id": db_term.id,
        "employee_id": db_term.employee_id,
        "termination_type": db_term.termination_type,
        "last_working_date": db_term.last_working_date.isoformat(),
        "status": db_term.status,
        "estimated_total_cost_aed": float(db_term.outstanding_salary_aed + db_term.gratuity_calculated_aed + db_term.notice_pay_aed)
    }


@app.get("/api/v1/termination/dashboard", response_model=List[dict], tags=["Termination"])
def get_termination_dashboard(current_date: Optional[date] = None, db: Session = Depends(get_db)):
    if current_date is None:
        current_date = date.today()
        
    terms = db.query(DBTermination).filter(DBTermination.status == "IN_PROGRESS").all()
    dashboard_data = []
    
    for t in terms:
        emp = db.query(DBEmployee).filter(DBEmployee.id == t.employee_id).first()
        emp_name = emp.full_name_en if emp else "Unknown"
        
        updated_steps = []
        red_flags_count = 0
        total_accrued_fine = 0.0
        days_passed = (current_date - t.last_working_date).days
        
        for step in t.steps:
            deadline_days = step["deadline_days"]
            deadline_date = t.last_working_date + timedelta(days=deadline_days)
            days_remaining = (deadline_date - current_date).days
            
            completed = step.get("completed", False)
            overdue = days_remaining < 0 and not completed
            
            # Calculate accrued fine exposure if overdue
            fine_val = 0.0
            step_action = step["action"].lower()
            if overdue:
                red_flags_count += 1
                if "visa" in step_action:
                    # AED 500/day starting from day 31
                    if days_passed > 30:
                        fine_val = (days_passed - 30) * 500.0
                elif "salary" in step_action or "gratuity" in step_action:
                    if days_passed > 14:
                        fine_val = 5000.0
                elif "passport" in step_action:
                    fine_val = 20000.0
                elif "absence report" in step_action:
                    if days_passed > 7:
                        fine_val = 20000.0
            
            total_accrued_fine += fine_val
            
            updated_steps.append({
                "step_number": step["step_number"],
                "action": step["action"],
                "deadline_days": deadline_days,
                "responsible_party": step["responsible_party"],
                "mohre_form": step["mohre_form"],
                "completed": completed,
                "completed_at": step.get("completed_at"),
                "days_remaining": days_remaining,
                "overdue": overdue,
                "fine_exposure_aed": fine_val
            })
            
        financial_summary = {
            "outstanding_salary_aed": float(t.outstanding_salary_aed),
            "gratuity_calculated_aed": float(t.gratuity_calculated_aed),
            "notice_pay_aed": float(t.notice_pay_aed),
            "total_cost_aed": float(t.outstanding_salary_aed + t.gratuity_calculated_aed + t.notice_pay_aed),
            "total_fine_exposure_aed": total_accrued_fine
        }
        
        dashboard_data.append({
            "id": t.id,
            "employee_id": t.employee_id,
            "employee_name": emp_name,
            "termination_type": t.termination_type,
            "last_working_date": t.last_working_date.isoformat(),
            "checklist": updated_steps,
            "red_flags": red_flags_count,
            "financial_summary": financial_summary
        })
        
    return dashboard_data


class CompleteStepPayload(BaseModel):
    step_number: int


@app.post("/api/v1/termination/{id}/complete-step", response_model=dict, tags=["Termination"])
def complete_termination_step(id: str, payload: CompleteStepPayload, db: Session = Depends(get_db)):
    term = db.query(DBTermination).filter(DBTermination.id == id).first()
    if not term:
        raise HTTPException(status_code=404, detail="Termination not found")
        
    steps = list(term.steps)
    all_completed = True
    
    for step in steps:
        if step["step_number"] == payload.step_number:
            step["completed"] = True
            step["completed_at"] = date.today().isoformat()
        if not step.get("completed", False):
            all_completed = False
            
    from sqlalchemy.orm.attributes import flag_modified
    term.steps = steps
    flag_modified(term, "steps")
    
    if all_completed:
        term.status = "COMPLETED"
        
    db.commit()
    
    return {
        "status": "success",
        "step_completed": payload.step_number,
        "termination_status": term.status
    }


@app.get("/api/v1/termination/{id}/form/{form_type}", tags=["Termination"])
def download_termination_form(id: str, form_type: str, db: Session = Depends(get_db)):
    term = db.query(DBTermination).filter(DBTermination.id == id).first()
    if not term:
        raise HTTPException(status_code=404, detail="Termination not found")
        
    emp = db.query(DBEmployee).filter(DBEmployee.id == term.employee_id).first()
    emp_name = emp.full_name_en if emp else "Unknown"
    department = emp.department if emp else "Unknown"
    basic_salary = float(emp.basic_salary_aed) if emp else 0.0
    
    passport_num = "N/A"
    if emp:
        doc = db.query(DBEmployeeDocument).filter(
            DBEmployeeDocument.employee_id == emp.id, 
            DBEmployeeDocument.document_type == DocumentType.PASSPORT
        ).first()
        if doc:
            passport_num = doc.document_number
            
    if form_type == "mohre_form_6":
        pdf_bytes = generate_mohre_form_6(
            employee_name=emp_name,
            employee_id=term.employee_id,
            department=department,
            basic_salary=basic_salary,
            termination_reason=term.reason or "",
            last_working_date=term.last_working_date.isoformat()
        )
        filename = f"mohre_form_6_{term.employee_id}.pdf"
    elif form_type == "absence_report":
        pdf_bytes = generate_mohre_absence_report(
            employee_name=emp_name,
            employee_id=term.employee_id,
            last_working_date=term.last_working_date.isoformat(),
            reason=term.reason or ""
        )
        filename = f"mohre_absence_report_{term.employee_id}.pdf"
    elif form_type == "gdrfa_visa_cancellation":
        pdf_bytes = generate_gdrfa_visa_cancellation(
            employee_name=emp_name,
            employee_id=term.employee_id,
            passport_number=passport_num,
            last_working_date=term.last_working_date.isoformat()
        )
        filename = f"gdrfa_visa_cancellation_{term.employee_id}.pdf"
    else:
        raise HTTPException(status_code=400, detail="Invalid form type")
        
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# --- Medical Insurance Compliance Endpoints ---

from wps_backend.models import DBInsurancePolicy, DBInsuranceTask, InsurancePolicyCreate
import wps_backend.insurance_engine as ins_engine

@app.post("/api/v1/insurance/policy", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_insurance_policy(payload: InsurancePolicyCreate, db: Session = Depends(get_db)):
    emp = db.query(DBEmployee).filter(DBEmployee.id == payload.employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    policy = DBInsurancePolicy(
        employee_id=payload.employee_id,
        provider_name=payload.provider_name,
        policy_number=payload.policy_number,
        card_number=payload.card_number,
        plan_type=payload.plan_type,
        emirate_compliance=payload.emirate_compliance,
        coverage_start_date=payload.coverage_start_date,
        coverage_end_date=payload.coverage_end_date,
        premium_annual_aed=payload.premium_annual_aed,
        employer_paid_aed=payload.employer_paid_aed,
        employee_paid_aed=payload.employee_paid_aed,
        covers_dependants=payload.covers_dependants,
        dependants_covered=payload.dependants_covered,
        status=payload.status or "ACTIVE",
        created_at=datetime.utcnow()
    )
    ins_engine.update_policy_status(policy, date.today())
    db.add(policy)
    db.commit()

    # Complete PENDING onboarding tasks
    tasks = db.query(DBInsuranceTask).filter(
        DBInsuranceTask.employee_id == payload.employee_id,
        DBInsuranceTask.status == "PENDING"
    ).all()
    for task in tasks:
        task.status = "COMPLETED"
    db.commit()

    return {"id": policy.id, "status": policy.status}

@app.get("/api/v1/insurance/dashboard", response_model=dict)
def get_insurance_dashboard(db: Session = Depends(get_db)):
    current_date = date.today()
    gaps = ins_engine.check_company_coverage_gaps(db, current_date)
    fines = ins_engine.fine_exposure_calculator(db, current_date)

    active_emps = db.query(DBEmployee).filter(DBEmployee.employment_status == EmploymentStatus.ACTIVE).all()

    dubai_total = 0
    dubai_compliant = 0
    abudhabi_total = 0
    abudhabi_compliant = 0

    for emp in active_emps:
        emirate = ins_engine.get_employee_emirate(emp, db)
        has_gap = any(gap["employee_id"] == emp.id for gap in gaps)

        if emirate == "dubai":
            dubai_total += 1
            if not has_gap:
                dubai_compliant += 1
        elif emirate == "abu_dhabi":
            abudhabi_total += 1
            if not has_gap:
                abudhabi_compliant += 1

    dubai_rate = (dubai_compliant / dubai_total * 100.0) if dubai_total > 0 else 100.0
    abudhabi_rate = (abudhabi_compliant / abudhabi_total * 100.0) if abudhabi_total > 0 else 100.0

    policies = db.query(DBInsurancePolicy).all()
    upcoming_renewals = []
    for p in policies:
        ins_engine.update_policy_status(p, current_date)
        if p.status in ["EXPIRING_30_DAYS", "EXPIRING_7_DAYS"]:
            emp = db.query(DBEmployee).filter(DBEmployee.id == p.employee_id).first()
            emp_name = emp.full_name_en if emp else "Unknown"
            upcoming_renewals.append({
                "policy_id": p.id,
                "employee_id": p.employee_id,
                "employee_name": emp_name,
                "provider_name": p.provider_name,
                "policy_number": p.policy_number,
                "coverage_end_date": p.coverage_end_date.isoformat(),
                "status": p.status
            })

    upcoming_renewals.sort(key=lambda x: x["coverage_end_date"])

    return {
        "coverage_rate_by_emirate": {
            "dubai": dubai_rate,
            "abu_dhabi": abudhabi_rate
        },
        "uncovered_employees": gaps,
        "fine_exposure": fines,
        "upcoming_renewals": upcoming_renewals
    }

@app.get("/api/v1/insurance/renewal-manifest", response_model=list)
def get_insurance_renewal_manifest(db: Session = Depends(get_db)):
    current_date = date.today()
    limit_date = current_date + timedelta(days=60)

    policies = db.query(DBInsurancePolicy).filter(
        DBInsurancePolicy.coverage_end_date >= current_date,
        DBInsurancePolicy.coverage_end_date <= limit_date
    ).all()

    manifest = []
    for p in policies:
        emp = db.query(DBEmployee).filter(DBEmployee.id == p.employee_id).first()
        emp_name = emp.full_name_en if emp else "Unknown"
        emirate = ins_engine.get_employee_emirate(emp, db) if emp else "dubai"

        manifest.append({
            "employee_id": p.employee_id,
            "employee_name": emp_name,
            "provider_name": p.provider_name,
            "policy_number": p.policy_number,
            "card_number": p.card_number,
            "plan_type": p.plan_type,
            "emirate": emirate,
            "coverage_end_date": p.coverage_end_date.isoformat(),
            "premium_annual_aed": float(p.premium_annual_aed),
            "covers_dependants": p.covers_dependants,
            "dependants_covered": p.dependants_covered or []
        })

    return manifest


# --- UAE VAT Compliance Endpoints ---

import re
from wps_backend.models import DBVATTransaction, VATTransactionCreate
import wps_backend.vat_engine as vat_engine

@app.post("/api/v1/vat/transaction", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_vat_transaction(payload: VATTransactionCreate, db: Session = Depends(get_db)):
    # Validate TRN formats
    if payload.supplier_trn and not vat_engine.validate_trn(payload.supplier_trn):
        raise HTTPException(status_code=400, detail="Invalid Supplier TRN format. Must be 100-XXXXXXXXX-XXXXX-XXXXX")
    if payload.customer_trn and not vat_engine.validate_trn(payload.customer_trn):
        raise HTTPException(status_code=400, detail="Invalid Customer TRN format. Must be 100-XXXXXXXXX-XXXXX-XXXXX")

    # Categorise service and calculate VAT
    category = vat_engine.categorize_hr_service(payload.transaction_type)
    vat_amt, total_amt = vat_engine.calculate_vat(payload.amount_aed, category)

    # Sequence invoice number
    inv_num = payload.invoice_number
    if not inv_num:
        inv_num = vat_engine.generate_sequential_invoice_number(db, payload.supply_date)

    existing = db.query(DBVATTransaction).filter(DBVATTransaction.invoice_number == inv_num).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Invoice number '{inv_num}' already exists")

    db_tx = DBVATTransaction(
        transaction_type=category,
        direction=payload.direction or "INPUT",
        description=payload.description,
        supplier_trn=payload.supplier_trn,
        customer_trn=payload.customer_trn,
        amount_aed=payload.amount_aed,
        vat_amount_aed=vat_amt,
        total_aed=total_amt,
        invoice_number=inv_num,
        supply_date=payload.supply_date,
        created_at=datetime.utcnow()
    )
    db.add(db_tx)
    db.commit()

    return {
        "id": db_tx.id,
        "transaction_type": db_tx.transaction_type,
        "direction": db_tx.direction,
        "description": db_tx.description,
        "supplier_trn": db_tx.supplier_trn,
        "customer_trn": db_tx.customer_trn,
        "amount_aed": float(db_tx.amount_aed),
        "vat_amount_aed": float(db_tx.vat_amount_aed),
        "total_aed": float(db_tx.total_aed),
        "invoice_number": db_tx.invoice_number,
        "supply_date": db_tx.supply_date.isoformat(),
        "created_at": db_tx.created_at.isoformat()
    }

@app.get("/api/v1/vat/summary", response_model=dict)
def get_vat_summary_report(month: Optional[str] = None, db: Session = Depends(get_db)):
    if not month:
        month = date.today().strftime("%Y-%m-%d")[:7]

    if not re.match(r"^\d{4}-\d{2}$", month):
        raise HTTPException(status_code=400, detail="Invalid month format. Must be YYYY-MM")

    summary = vat_engine.get_vat_summary(db, month)
    return summary

@app.get("/api/v1/vat/transaction/{id}/invoice")
def get_vat_invoice_pdf(id: str, db: Session = Depends(get_db)):
    transaction = db.query(DBVATTransaction).filter(DBVATTransaction.id == id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="VAT Transaction not found")

    pdf_bytes = vat_engine.generate_fta_invoice_pdf(transaction)
    filename = f"tax_invoice_{transaction.invoice_number}.pdf"

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# --- Contact Form Submission Endpoint ---

from wps_backend.models import DBContactSubmission, ContactSubmissionCreate

@app.post("/api/v1/contact/submit", response_model=dict)
def submit_contact_form(payload: ContactSubmissionCreate, db: Session = Depends(get_db)):
    db_submission = DBContactSubmission(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        location=payload.location,
        company_name=payload.company_name,
        company_size=payload.company_size,
        message=payload.message,
        created_at=datetime.utcnow()
    )
    db.add(db_submission)
    db.commit()

    logger.info("contact_submission_received", action="submit_contact", company=payload.company_name, company_size=payload.company_size, location=payload.location)

    return {"status": "success", "message": "Contact submission recorded successfully."}


class CRMStatusUpdateRequest(BaseModel):
    stage: CRMLeadStage


# =====================================================
# CRM Helpers
# =====================================================

def generate_crm_lead_code(
    tenant_id: str,
    db: Session
) -> str:
    """
    Generates tenant-scoped lead codes:

    CRM-000001
    CRM-000002
    CRM-000003
    """

    counter = (
        db.query(DBCRMLeadCounter)
        .filter(DBCRMLeadCounter.tenant_id == tenant_id)
        .first()
    )

    if counter is None:
        counter = DBCRMLeadCounter(
            tenant_id=tenant_id,
            next_val=1
        )
        db.add(counter)
        db.flush()

    lead_number = counter.next_val

    counter.next_val += 1

    return f"CRM-{lead_number:06d}"


# =====================================================
# Endpoints
# =====================================================



# -------------------------------------------------------------
# Consolidated Auth, HRMS, Rewards, and Audit Log Endpoints
# -------------------------------------------------------------

JWT_SECRET = os.getenv("JWT_SECRET")

def write_cryptographic_audit_log(
    actor_id: Optional[str],
    action: str,
    resource: Optional[str],
    details: dict,
    tenant_id: str,
    db: Session
) -> DBAuditLog:
    # Fetch the most recent audit log for this tenant to link the blockchain-style hash chain
    last_log = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == tenant_id).order_by(DBAuditLog.timestamp.desc(), DBAuditLog.id.desc()).first()
    prev_hash = last_log.cryptographic_hash if (last_log and last_log.cryptographic_hash) else "0" * 64

    # Format details as a compact JSON string to avoid whitespace differences in hash calculation
    details_str = json.dumps(details, separators=(',', ':'))
    raw_content = f"{prev_hash}|||{action}|||{resource or ''}|||{details_str}|||{tenant_id}"
    cryptographic_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()
    
    log = DBAuditLog(
        id=str(uuid.uuid4()),
        actor_id=actor_id,
        action=action,
        resource=resource,
        details=json.dumps(details),
        tenant_id=tenant_id,
        cryptographic_hash=cryptographic_hash
    )
    db.add(log)
    return log

class UserContext:
    def __init__(self, id: str, emp_id: str, role: str, department: str, tenant_id: str):
        self.id = id
        self.emp_id = emp_id
        self.role = role
        self.department = department
        self.tenant_id = tenant_id

def get_current_user(
    authorization: Optional[str] = Header(None),
    x_api_key: Optional[str] = Header(None, alias="X-API-Key"),
    db: Session = Depends(get_db)
) -> UserContext:
    # 1. API Key Auth check
    if x_api_key:
        tenant = db.query(DBTenant).filter(DBTenant.api_key == x_api_key).first()
        if not tenant:
            raise HTTPException(status_code=401, detail="Unauthorized: Invalid API Key")
        return UserContext(
            id="SYSTEM",
            emp_id="SYS-KEY",
            role="superadmin",
            department="Integration",
            tenant_id=tenant.id
        )

    # 2. JWT Auth check
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized: Missing or malformed token or API Key")

    token = authorization.split(" ")[1]
    if not JWT_SECRET:
        raise HTTPException(status_code=500, detail="JWT_SECRET is not configured on the server")
        
    try:
        decoded = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Unauthorized: Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Unauthorized: Invalid token")

    user = db.query(DBUser).filter(DBUser.id == decoded.get("id")).first()
    if not user or user.tenant_id != decoded.get("tenantId") or not user.is_active:
        raise HTTPException(status_code=401, detail="Unauthorized: Session is invalid or tenant mismatched")

    return UserContext(
        id=user.id,
        emp_id=user.emp_id,
        role=user.role.name,
        department=user.department,
        tenant_id=user.tenant_id
    )

@app.get("/api/v1/documents/expiring", response_model=dict)
def get_expiring_documents(
    region: Optional[str] = None,
    current_user: UserContext = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from wps_backend.expiry_engine import check_expiring_documents
    
    # Check expiring documents
    expiring = check_expiring_documents(db, current_user.tenant_id, region=region)
    
    # Group by document_type and urgency
    result = {}
    for doc, urgency, days_remaining in expiring:
        doc_type_str = getattr(doc.document_type, "value", str(doc.document_type))
        if doc_type_str not in result:
            result[doc_type_str] = {
                "critical": [],
                "warning": []
            }
            
        doc_data = {
            "id": doc.id,
            "userId": doc.user_id,
            "tenantId": doc.tenant_id,
            "region": doc.region,
            "documentType": doc_type_str,
            "documentNumber": doc.document_number,
            "issueDate": doc.issue_date.isoformat(),
            "expiryDate": doc.expiry_date.isoformat(),
            "reminderDaysBefore": doc.reminder_days_before,
            "daysRemaining": days_remaining,
            "status": doc.status
        }
        
        result[doc_type_str][urgency].append(doc_data)
        
    return result

class RequirePermission:
    def __init__(self, permission: str):
        self.permission = permission

    def __call__(self, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
        if user.emp_id == "SYS-KEY":
            return user
        
        db_user = db.query(DBUser).filter(DBUser.id == user.id).first()
        if not db_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        try:
            permissions = json.loads(db_user.role.permissions)
        except Exception:
            permissions = []
            
        if "ALL" in permissions or self.permission in permissions:
            return user
        
        raise HTTPException(status_code=403, detail=f"Forbidden: Requires {self.permission} permission")


# Schemas
class RegisterRequest(BaseModel):
    tenantName: str
    apiKey: str
    name: str
    email: str
    password: str
    department: str
    region: Optional[str] = "me-central-1"
    auditLogRetention: Optional[str] = "indefinite"

class LoginRequest(BaseModel):
    email: Optional[str] = None
    password: Optional[str] = None
    empId: Optional[str] = None

class EmployeeOnboardRequest(BaseModel):
    name: str
    email: str
    department: Optional[str] = "Engineering"
    role: Optional[str] = "employee"
    status: Optional[str] = "Onboarding"
    doj: Optional[str] = ""
    manager: Optional[str] = "Siddharth A."
    empType: Optional[str] = "Full-Time"
    ctc: Optional[int] = 0
    location: Optional[str] = "Bangalore HQ"

class ClaimCreateRequest(BaseModel):
    code: str
    name: str
    category: Optional[str] = "General"
    points: int
    date: Optional[str] = None
    status: Optional[str] = "PENDING APPROVAL"

class CampaignCreateRequest(BaseModel):
    title: str
    dept: Optional[str] = "All Departments"
    award: Optional[str] = "500 pts"
    progress: Optional[int] = 0
    desc: Optional[str] = ""

class SocialPostCreateRequest(BaseModel):
    sender: str
    recipient: str
    badge: str
    badgeName: str
    message: str
    likes: Optional[int] = 0
    theme: Optional[str] = "classic"
    date: Optional[str] = None

class TransactionCreateRequest(BaseModel):
    amount: float
    category: str
    description: str

class AuditLogCreateRequest(BaseModel):
    action: str
    resource: Optional[str] = None
    details: dict


class LeaveRequestCreate(BaseModel):
    leaveTypeId: str
    startDate: str
    endDate: str


class LeaveApprovePayload(BaseModel):
    status: str
# mypart
class CRMLeadCreateRequest(BaseModel):
    companyName: str
    contactName: str
    contactEmail: str
    contactPhone: Optional[str] = None
    source: Optional[str] = "Website"
    industry: Optional[str] = None
    location: Optional[str] = None
    dealValue: Optional[float] = 0
    currency: Optional[str] = "AED"
    notes: Optional[str] = None
    followupDate: Optional[str] = None
# mypart
class CRMLeadUpdateRequest(BaseModel):
    companyName: Optional[str] = None
    contactName: Optional[str] = None
    contactEmail: Optional[str] = None
    contactPhone: Optional[str] = None
    source: Optional[str] = None
    industry: Optional[str] = None
    location: Optional[str] = None
    dealValue: Optional[float] = None
    currency: Optional[str] = None
    notes: Optional[str] = None
    followupDate: Optional[str] = None

class CRMActivityCreateRequest(BaseModel):
    activityType: CRMActivityType
    description: str

class CRMAssignmentRequest(BaseModel):
    assignedToId: str

class CRMStatusUpdateRequest(BaseModel):
    stage: CRMLeadStage
# Endpoints
@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register_tenant_user(payload: RegisterRequest, db: Session = Depends(get_db)):
    region = payload.region or "me-central-1"

    # Switch sessionmaker to target region database if not the default region
    from wps_backend.database import REGIONAL_SESSIONS, GlobalSessionLocal, DBGlobalUserMapping, DBGlobalTenantMapping
    if region != "me-central-1":
        db.close()
        session_maker = REGIONAL_SESSIONS.get(region, REGIONAL_SESSIONS["me-central-1"])
        db = session_maker()

    # Check if tenant exists in regional DB
    existing_tenant = db.query(DBTenant).filter(DBTenant.name == payload.tenantName).first()
    if existing_tenant:
        raise HTTPException(status_code=400, detail="Tenant with this name already exists")

    # Check if user exists in regional DB
    existing_user = db.query(DBUser).filter(DBUser.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    # Get or create superadmin role in regional DB
    superadmin_role = db.query(DBRole).filter(DBRole.name == "superadmin").first()
    if not superadmin_role:
        superadmin_role = DBRole(id=str(uuid.uuid4()), name="superadmin", permissions=json.dumps(["ALL"]))
        db.add(superadmin_role)
        db.commit()
        db.refresh(superadmin_role)

    # Hash password
    salt = bcrypt.gensalt()
    pwd_bytes = payload.password.encode('utf-8')
    password_hash = bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

    # Employee ID generation
    user_count = db.query(DBUser).count()
    emp_id = f"EMP-{100 + user_count}"

    # Create tenant and user in transaction
    try:
        tenant = DBTenant(
            id=str(uuid.uuid4()),
            name=payload.tenantName,
            api_key=payload.apiKey,
            audit_log_retention=payload.auditLogRetention or "indefinite"
        )
        db.add(tenant)
        db.flush()  # get tenant ID

        user = DBUser(
            id=str(uuid.uuid4()),
            emp_id=emp_id,
            name=payload.name,
            email=payload.email,
            department=payload.department,
            role_id=superadmin_role.id,
            password_hash=password_hash,
            tenant_id=tenant.id
        )
        db.add(user)
        
        # Write to Global Registry Database
        global_db = GlobalSessionLocal()
        try:
            user_mapping = DBGlobalUserMapping(email=payload.email, tenant_id=tenant.id, region=region)
            tenant_mapping = DBGlobalTenantMapping(api_key=payload.apiKey, tenant_id=tenant.id, region=region)
            global_db.add(user_mapping)
            global_db.add(tenant_mapping)
            global_db.commit()
        except Exception as global_err:
            global_db.rollback()
            raise global_err
        finally:
            global_db.close()
            
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Database error during registration: {str(e)}")

    return {
        "message": "Tenant and administrator registered successfully",
        "tenant": {"id": tenant.id, "name": tenant.name},
        "user": {
            "id": user.id,
            "name": user.name,
            "empId": user.emp_id,
            "email": user.email,
            "role": "superadmin"
        }
    }

@app.post("/api/auth/login")
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    if not JWT_SECRET:
        raise HTTPException(status_code=500, detail="JWT_SECRET is not configured on the server")

    # 1. Lookup email in the global registry DB to resolve the region
    region = "me-central-1"
    from wps_backend.database import GlobalSessionLocal, DBGlobalUserMapping, REGIONAL_SESSIONS
    
    if payload.email:
        global_db = GlobalSessionLocal()
        try:
            mapping = global_db.query(DBGlobalUserMapping).filter(DBGlobalUserMapping.email == payload.email).first()
            if mapping:
                region = mapping.region
        finally:
            global_db.close()

    # 2. Switch sessionmaker to target region database if not the default region
    if region != "me-central-1":
        db.close()
        session_maker = REGIONAL_SESSIONS.get(region, REGIONAL_SESSIONS["me-central-1"])
        db = session_maker()

    if payload.empId:
        user = db.query(DBUser).filter(DBUser.emp_id == payload.empId).first()
        if not user:
            raise HTTPException(status_code=401, detail="Invalid Employee ID switcher selection")
    else:
        if not payload.email or not payload.password:
            raise HTTPException(status_code=400, detail="Email and password required")
        user = db.query(DBUser).filter(DBUser.email == payload.email).first()
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        pwd_bytes = payload.password.encode('utf-8')
        h_bytes = user.password_hash.encode('utf-8')
        if not bcrypt.checkpw(pwd_bytes, h_bytes):
            raise HTTPException(status_code=401, detail="Invalid credentials")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is inactive")

    # Create JWT token with enforced expiry (24h) and regional routing claim
    token_payload = {
        "id": user.id,
        "empId": user.emp_id,
        "role": user.role.name,
        "department": user.department,
        "tenantId": user.tenant_id,
        "region": region,
        "exp": datetime.utcnow() + timedelta(hours=24)
    }
    token = jwt.encode(token_payload, JWT_SECRET, algorithm="HS256")

    return {
        "token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "empId": user.emp_id,
            "department": user.department,
            "role": user.role.name,
            "tenantId": user.tenant_id,
            "tenantName": user.tenant.name
        }
    }

@app.get("/api/auth/me")
def get_auth_me(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    db_user = db.query(DBUser).filter(DBUser.id == user.id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    try:
        perms = json.loads(db_user.role.permissions)
    except Exception:
        perms = []

    return {
        "id": db_user.id,
        "name": db_user.name,
        "empId": db_user.emp_id,
        "department": db_user.department,
        "role": db_user.role.name,
        "tenantId": db_user.tenant_id,
        "tenantName": db_user.tenant.name,
        "permissions": perms
    }

@app.get("/api/hrms/employees")
def get_hrms_employees(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    employees = db.query(DBUser).filter(DBUser.tenant_id == user.tenant_id).order_by(DBUser.emp_id.asc()).all()
    
    mapped = []
    for emp in employees:
        mapped.append({
            "id": emp.id,
            "empId": emp.emp_id,
            "name": emp.name,
            "email": emp.email,
            "department": emp.department,
            "role": emp.role.name,
            "status": emp.status,
            "doj": emp.doj,
            "manager": emp.manager,
            "empType": emp.emp_type,
            "ctc": emp.ctc,
            "location": emp.location,
            "isActive": emp.is_active
        })
    return mapped

@app.post("/api/hrms/onboard", status_code=status.HTTP_201_CREATED)
def onboard_employee(payload: EmployeeOnboardRequest, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    # Get or create role
    role_name = payload.role or "employee"
    matched_role = db.query(DBRole).filter(DBRole.name == role_name).first()
    if not matched_role:
        matched_role = DBRole(id=str(uuid.uuid4()), name=role_name, permissions=json.dumps(["VIEW_SELF"]))
        db.add(matched_role)
        db.commit()
        db.refresh(matched_role)

    user_count = db.query(DBUser).count()
    emp_id = f"EMP-{100 + user_count}"

    # Default password hash for welcome
    salt = bcrypt.gensalt()
    pwd_bytes = 'welcome2026'.encode('utf-8')
    default_password_hash = bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

    new_emp = DBUser(
        id=str(uuid.uuid4()),
        emp_id=emp_id,
        name=payload.name,
        email=payload.email,
        department=payload.department or "Engineering",
        role_id=matched_role.id,
        password_hash=default_password_hash,
        tenant_id=user.tenant_id,
        status=payload.status or "Onboarding",
        doj=payload.doj or date.today().isoformat(),
        manager=payload.manager or "Siddharth A.",
        emp_type=payload.empType or "Full-Time",
        ctc=payload.ctc or 0,
        location=payload.location or "Bangalore HQ"
    )

    db.add(new_emp)
    
    # Write cryptographic audit log
    audit_details = {"name": payload.name, "email": payload.email, "department": payload.department, "role": role_name}
    write_cryptographic_audit_log(
        actor_id=None if user.id == "SYSTEM" else user.id,
        action="ONBOARD_EMPLOYEE",
        resource=new_emp.id,
        details=audit_details,
        tenant_id=user.tenant_id,
        db=db
    )
    
    db.commit()
    db.refresh(new_emp)

    return {
        "id": new_emp.id,
        "empId": new_emp.emp_id,
        "name": new_emp.name,
        "email": new_emp.email,
        "department": new_emp.department,
        "role": matched_role.name,
        "status": new_emp.status,
        "doj": new_emp.doj,
        "manager": new_emp.manager,
        "empType": new_emp.emp_type,
        "ctc": new_emp.ctc,
        "location": new_emp.location,
        "isActive": new_emp.is_active
    }

@app.get("/api/rewards/claims")
def get_reward_claims(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    claims = db.query(DBRewardClaim).filter(DBRewardClaim.tenant_id == user.tenant_id).order_by(DBRewardClaim.created_at.desc()).all()
    return [{
        "id": c.id,
        "code": c.code,
        "name": c.name,
        "category": c.category,
        "points": c.points,
        "date": c.date,
        "status": c.status,
        "tenantId": c.tenant_id,
        "createdAt": c.created_at.isoformat()
    } for c in claims]

@app.post("/api/rewards/claims", status_code=status.HTTP_201_CREATED)
def create_reward_claim(payload: ClaimCreateRequest, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    new_claim = DBRewardClaim(
        id=str(uuid.uuid4()),
        code=payload.code,
        name=payload.name,
        category=payload.category or "General",
        points=payload.points,
        date=payload.date or date.today().isoformat(),
        status=payload.status or "PENDING APPROVAL",
        tenant_id=user.tenant_id
    )
    db.add(new_claim)

    audit_details = {"code": payload.code, "name": payload.name, "points": payload.points}
    write_cryptographic_audit_log(
        actor_id=None if user.id == "SYSTEM" else user.id,
        action="CLAIMED_REWARD",
        resource=new_claim.id,
        details=audit_details,
        tenant_id=user.tenant_id,
        db=db
    )
    db.commit()
    db.refresh(new_claim)

    return {
        "id": new_claim.id,
        "code": new_claim.code,
        "name": new_claim.name,
        "category": new_claim.category,
        "points": new_claim.points,
        "date": new_claim.date,
        "status": new_claim.status,
        "tenantId": new_claim.tenant_id,
        "createdAt": new_claim.created_at.isoformat()
    }

@app.post("/api/rewards/claims/{code}/approve")
def approve_reward_claim(code: str, user: UserContext = Depends(RequirePermission("ALL")), db: Session = Depends(get_db)):
    claim = db.query(DBRewardClaim).filter(DBRewardClaim.code == code, DBRewardClaim.tenant_id == user.tenant_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim code not found for this tenant")

    # Segregation of Duties - Self-approval check
    allow_self_approval = os.getenv("ALLOW_SELF_APPROVAL", "false").lower() == "true"
    if not allow_self_approval:
        claim_log = db.query(DBAuditLog).filter(
            DBAuditLog.action == "CLAIMED_REWARD",
            DBAuditLog.resource == claim.id,
            DBAuditLog.tenant_id == user.tenant_id
        ).first()
        if claim_log and claim_log.actor_id == user.id:
            raise HTTPException(status_code=403, detail="Forbidden: Self-approval is not allowed")

    claim.status = "DELIVERED"

    audit_details = {"code": code}
    write_cryptographic_audit_log(
        actor_id=user.id,
        action="APPROVED_REWARD_CLAIM",
        resource=claim.id,
        details=audit_details,
        tenant_id=user.tenant_id,
        db=db
    )
    db.commit()
    db.refresh(claim)

    return {
        "id": claim.id,
        "code": claim.code,
        "name": claim.name,
        "category": claim.category,
        "points": claim.points,
        "date": claim.date,
        "status": claim.status,
        "tenantId": claim.tenant_id,
        "createdAt": claim.created_at.isoformat()
    }

@app.get("/api/rewards/campaigns")
def get_incentive_campaigns(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    campaigns = db.query(DBIncentiveCampaign).filter(DBIncentiveCampaign.tenant_id == user.tenant_id).all()
    return [{
        "id": c.id,
        "title": c.title,
        "dept": c.dept,
        "award": c.award,
        "progress": c.progress,
        "desc": c.desc,
        "tenantId": c.tenant_id,
        "createdAt": c.created_at.isoformat()
    } for c in campaigns]

@app.post("/api/rewards/campaigns", status_code=status.HTTP_201_CREATED)
def create_incentive_campaign(payload: CampaignCreateRequest, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    campaign = DBIncentiveCampaign(
        id=str(uuid.uuid4()),
        title=payload.title,
        dept=payload.dept or "All Departments",
        award=payload.award or "500 pts",
        progress=payload.progress or 0,
        desc=payload.desc or "",
        tenant_id=user.tenant_id
    )
    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    return {
        "id": campaign.id,
        "title": campaign.title,
        "dept": campaign.dept,
        "award": campaign.award,
        "progress": campaign.progress,
        "desc": campaign.desc,
        "tenantId": campaign.tenant_id,
        "createdAt": campaign.created_at.isoformat()
    }

@app.get("/api/rewards/social-wall")
def get_social_wall_posts(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    posts = db.query(DBSocialWallPost).filter(DBSocialWallPost.tenant_id == user.tenant_id).order_by(DBSocialWallPost.created_at.desc()).all()
    return [{
        "id": p.id,
        "sender": p.sender,
        "recipient": p.recipient,
        "badge": p.badge,
        "badgeName": p.badge_name,
        "message": p.message,
        "likes": p.likes,
        "theme": p.theme,
        "date": p.date,
        "tenantId": p.tenant_id,
        "createdAt": p.created_at.isoformat()
    } for p in posts]

@app.post("/api/rewards/social-wall", status_code=status.HTTP_201_CREATED)
def create_social_wall_post(payload: SocialPostCreateRequest, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    post = DBSocialWallPost(
        id=str(uuid.uuid4()),
        sender=payload.sender,
        recipient=payload.recipient,
        badge=payload.badge,
        badge_name=payload.badgeName,
        message=payload.message,
        likes=payload.likes or 0,
        theme=payload.theme or "classic",
        date=payload.date or datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
        tenant_id=user.tenant_id
    )
    db.add(post)
    db.commit()
    db.refresh(post)

    return {
        "id": post.id,
        "sender": post.sender,
        "recipient": post.recipient,
        "badge": post.badge,
        "badgeName": post.badge_name,
        "message": post.message,
        "likes": post.likes,
        "theme": post.theme,
        "date": post.date,
        "tenantId": post.tenant_id,
        "createdAt": post.created_at.isoformat()
    }

@app.get("/api/rewards/budgets")
def get_department_budgets(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    budgets = db.query(DBDepartmentBudget).filter(DBDepartmentBudget.tenant_id == user.tenant_id).all()
    return [{
        "id": b.id,
        "name": b.name,
        "allocated": b.allocated,
        "disbursed": b.disbursed,
        "tenantId": b.tenant_id,
        "createdAt": b.created_at.isoformat()
    } for b in budgets]

@app.get("/api/ledger/transactions")
def get_ledger_transactions(user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    is_high_priv = (user.role in ["superadmin", "cfo"]) or (user.emp_id == "SYS-KEY")

    if is_high_priv:
        txs = db.query(DBRequestedTransaction).filter(DBRequestedTransaction.tenant_id == user.tenant_id).order_by(DBRequestedTransaction.created_at.desc()).all()
    else:
        txs = db.query(DBRequestedTransaction).filter(
            DBRequestedTransaction.tenant_id == user.tenant_id,
            DBRequestedTransaction.requested_by_id == user.id
        ).order_by(DBRequestedTransaction.created_at.desc()).all()

    mapped = []
    for t in txs:
        # Resolve requester details
        req_user = db.query(DBUser).filter(DBUser.id == t.requested_by_id).first()
        req_name = req_user.name if req_user else "System"
        req_emp = req_user.emp_id if req_user else "SYS-KEY"
        req_dept = req_user.department if req_user else "Integration"

        mapped.append({
            "id": t.id,
            "amount": float(t.amount),
            "category": t.category,
            "description": t.description,
            "status": t.status,
            "requestedById": t.requested_by_id,
            "requestedBy": {
                "name": req_name,
                "empId": req_emp,
                "department": req_dept
            },
            "approvedById": t.approved_by_id,
            "tenantId": t.tenant_id,
            "createdAt": t.created_at.isoformat(),
            "updatedAt": t.updated_at.isoformat()
        })
    return mapped

@app.post("/api/ledger/transaction", status_code=status.HTTP_201_CREATED)
def create_ledger_transaction(payload: TransactionCreateRequest, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.id == "SYSTEM":
        first_user = db.query(DBUser).filter(DBUser.tenant_id == user.tenant_id).first()
        req_by_id = first_user.id if first_user else "SYSTEM"
    else:
        req_by_id = user.id

    tx = DBRequestedTransaction(
        id=str(uuid.uuid4()),
        amount=Decimal(str(payload.amount)),
        category=payload.category,
        description=payload.description,
        status="PENDING",
        requested_by_id=req_by_id,
        tenant_id=user.tenant_id
    )
    db.add(tx)

    audit_details = {"amount": payload.amount, "category": payload.category, "description": payload.description}
    write_cryptographic_audit_log(
        actor_id=None if user.id == "SYSTEM" else user.id,
        action="CREATED_TRANSACTION",
        resource=tx.id,
        details=audit_details,
        tenant_id=user.tenant_id,
        db=db
    )
    db.commit()
    db.refresh(tx)

    return {
        "id": tx.id,
        "amount": float(tx.amount),
        "category": tx.category,
        "description": tx.description,
        "status": tx.status,
        "requestedById": tx.requested_by_id,
        "tenantId": tx.tenant_id,
        "createdAt": tx.created_at.isoformat()
    }

@app.post("/api/audit/log", status_code=status.HTTP_201_CREATED)
def create_audit_log_endpoint(payload: AuditLogCreateRequest, user: UserContext = Depends(get_current_user), db: Session = Depends(get_db)):
    log = write_cryptographic_audit_log(
        actor_id=None if user.id == "SYSTEM" else user.id,
        action=payload.action,
        resource=payload.resource,
        details=payload.details,
        tenant_id=user.tenant_id,
        db=db
    )
    db.commit()
    db.refresh(log)

    return {
        "id": log.id,
        "actorId": log.actor_id,
        "action": log.action,
        "resource": log.resource,
        "details": json.loads(log.details),
        "tenantId": log.tenant_id,
        "timestamp": log.timestamp.isoformat(),
        "cryptographicHash": log.cryptographic_hash
    }

@app.get("/api/audit/logs")
def get_audit_logs(user: UserContext = Depends(RequirePermission("VIEW_LEDGER")), db: Session = Depends(get_db)):
    logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == user.tenant_id).order_by(DBAuditLog.timestamp.desc()).limit(100).all()
    
    mapped = []
    for log in logs:
        actor_name = None
        actor_role = None
        if log.actor_id:
            actor_user = db.query(DBUser).filter(DBUser.id == log.actor_id).first()
            if actor_user:
                actor_name = actor_user.name
                actor_role = actor_user.role.name
        
        mapped.append({
            "id": log.id,
            "actorId": log.actor_id,
            "action": log.action,
            "resource": log.resource,
            "details": log.details,
            "timestamp": log.timestamp.isoformat(),
            "cryptographicHash": log.cryptographic_hash,
            "actor": {
                "name": actor_name,
                "role": {"name": actor_role}
            } if actor_name else None
        })
    return mapped


@app.post("/api/v1/audit/verify", response_model=dict)
def verify_audit_logs_endpoint(user: UserContext = Depends(RequirePermission("ALL")), db: Session = Depends(get_db)):
    from wps_backend.audit import verify_audit_chain
    is_valid, broken_id = verify_audit_chain(db)
    if not is_valid:
        return {"status": "failed", "valid": False, "broken_at_id": broken_id}
    return {"status": "success", "valid": True, "broken_at_id": None}


@app.get("/api/v1/audit/export")
def export_audit_logs_endpoint(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    actor_id: Optional[str] = None,
    format: str = "json",
    user: UserContext = Depends(RequirePermission("ALL")),
    db: Session = Depends(get_db)
):
    # Enforce tenant isolation
    query = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == user.tenant_id)
    
    # Filter by date range (inclusive of start_date, and inclusive of the entire day for end_date if it's just YYYY-MM-DD)
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date)
        except ValueError:
            try:
                start_dt = datetime.strptime(start_date, "%Y-%m-%d")
            except ValueError as e:
                raise HTTPException(status_code=400, detail=f"Invalid start_date format. Use YYYY-MM-DD or ISO format. Error: {str(e)}")
        query = query.filter(DBAuditLog.timestamp >= start_dt)
        
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date)
        except ValueError:
            try:
                # Add 1 day to make the end date inclusive
                end_dt = datetime.strptime(end_date, "%Y-%m-%d") + timedelta(days=1)
            except ValueError as e:
                raise HTTPException(status_code=400, detail=f"Invalid end_date format. Use YYYY-MM-DD or ISO format. Error: {str(e)}")
        query = query.filter(DBAuditLog.timestamp < end_dt)
        
    if actor_id:
        query = query.filter(DBAuditLog.actor_id == actor_id)
        
    logs = query.order_by(DBAuditLog.timestamp.asc()).all()
    
    if format == "csv":
        import csv
        import io
        from fastapi.responses import StreamingResponse
        
        output = io.StringIO()
        writer = csv.writer(output)
        # Headers
        writer.writerow(["id", "actor_id", "action", "resource", "details", "timestamp", "cryptographic_hash"])
        for log in logs:
            writer.writerow([
                log.id,
                log.actor_id,
                log.action,
                log.resource,
                log.details,
                log.timestamp.isoformat(),
                log.cryptographic_hash
            ])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=audit_logs_{user.tenant_id}.csv"}
        )
    else:
        # JSON format
        mapped = []
        for log in logs:
            mapped.append({
                "id": log.id,
                "actorId": log.actor_id,
                "action": log.action,
                "resource": log.resource,
                "details": json.loads(log.details) if isinstance(log.details, str) else log.details,
                "timestamp": log.timestamp.isoformat(),
                "cryptographicHash": log.cryptographic_hash
            })
        return {"logs": mapped}


# --- Leave & Attendance Management Module Endpoints ---

@app.post("/api/v1/leave/request", status_code=status.HTTP_201_CREATED)
def create_leave_request(
    payload: LeaveRequestCreate,
    user: UserContext = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        start_date = datetime.strptime(payload.startDate, "%Y-%m-%d").date()
        end_date = datetime.strptime(payload.endDate, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    if start_date > end_date:
        raise HTTPException(status_code=400, detail="Start date must be before or equal to end date")

    # Fetch leave type
    leave_type = db.query(DBLeaveType).filter(DBLeaveType.id == payload.leaveTypeId).first()
    if not leave_type:
        raise HTTPException(status_code=404, detail="Leave type not found")

    # Fetch user
    db_user = db.query(DBUser).filter(DBUser.id == user.id, DBUser.tenant_id == user.tenant_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Extract emirate for UAE region
    emirate = None
    if db_user.location and ("uae" in leave_type.region.lower() or "me-central-1" in leave_type.region.lower()):
        loc_lower = db_user.location.lower()
        if "dubai" in loc_lower:
            emirate = "Dubai"
        elif "abu dhabi" in loc_lower:
            emirate = "Abu Dhabi"
        elif "sharjah" in loc_lower:
            emirate = "Sharjah"

    # Check public holiday collisions
    from wps_backend.leave_engine import check_public_holiday_collision
    holidays = check_public_holiday_collision(start_date, end_date, leave_type.region, emirate, db)

    requested_days = (end_date - start_date).days + 1

    # Validate leave rules
    if "annual" in leave_type.name.lower():
        # Compute dynamic accruals based on hire date (doj)
        hire_date = date.today()
        if db_user.doj:
            try:
                hire_date = datetime.strptime(db_user.doj, "%Y-%m-%d").date()
            except ValueError:
                pass
        
        from wps_backend.leave_engine import calculate_annual_leave_accrual
        accrued = calculate_annual_leave_accrual(hire_date, date.today())
        
        # Check used annual leave this year
        used_days = 0.0
        balance = db.query(DBLeaveBalance).filter(
            DBLeaveBalance.user_id == user.id,
            DBLeaveBalance.leave_type_id == leave_type.id,
            DBLeaveBalance.tenant_id == user.tenant_id,
            DBLeaveBalance.year == start_date.year
        ).first()
        if balance:
            used_days = float(balance.used_days)
            
        remaining = accrued - used_days
        if requested_days > remaining:
            raise HTTPException(status_code=400, detail=f"Insufficient annual leave balance. Remaining: {remaining}, Requested: {requested_days}")
            
    elif "sick" in leave_type.name.lower():
        # Check sick leave tiers limits
        used_sick = 0.0
        balance = db.query(DBLeaveBalance).filter(
            DBLeaveBalance.user_id == user.id,
            DBLeaveBalance.leave_type_id == leave_type.id,
            DBLeaveBalance.tenant_id == user.tenant_id,
            DBLeaveBalance.year == start_date.year
        ).first()
        if balance:
            used_sick = float(balance.used_days)
            
        from wps_backend.leave_engine import calculate_sick_leave_pay_tiers
        tiers = calculate_sick_leave_pay_tiers(used_sick, requested_days)
        if tiers["rejected"] > 0:
            raise HTTPException(status_code=400, detail=f"Sick leave request exceeds the statutory 90 days limit. Rejected days: {tiers['rejected']}")

    # Create the request
    new_request = DBLeaveRequest(
        id=str(uuid.uuid4()),
        user_id=user.id,
        leave_type_id=leave_type.id,
        tenant_id=user.tenant_id,
        start_date=start_date,
        end_date=end_date,
        status="pending",
        requested_at=datetime.utcnow()
    )
    db.add(new_request)

    # Write WORM cryptographic audit log
    details = {
        "leaveTypeId": leave_type.id,
        "leaveTypeName": leave_type.name,
        "startDate": payload.startDate,
        "endDate": payload.endDate,
        "durationDays": requested_days,
        "holidaysCollision": [h["name"] for h in holidays]
    }
    write_cryptographic_audit_log(
        actor_id=user.id,
        action="CREATE_LEAVE_REQUEST",
        resource=new_request.id,
        details=details,
        tenant_id=user.tenant_id,
        db=db
    )
    db.commit()
    db.refresh(new_request)

    return {
        "id": new_request.id,
        "userId": new_request.user_id,
        "leaveTypeId": new_request.leave_type_id,
        "tenantId": new_request.tenant_id,
        "startDate": new_request.start_date.isoformat(),
        "endDate": new_request.end_date.isoformat(),
        "status": new_request.status,
        "approverId": new_request.approver_id,
        "requestedAt": new_request.requested_at.isoformat(),
        "holidaysCollision": holidays
    }


@app.get("/api/v1/leave/balance/{userId}")
def get_leave_balance(
    userId: str,
    user: UserContext = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Enforce tenant isolation
    db_user = db.query(DBUser).filter(DBUser.id == userId, DBUser.tenant_id == user.tenant_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found or access denied")

    leave_types = db.query(DBLeaveType).all()
    current_year = date.today().year
    balances = []

    for lt in leave_types:
        balance = db.query(DBLeaveBalance).filter(
            DBLeaveBalance.user_id == userId,
            DBLeaveBalance.leave_type_id == lt.id,
            DBLeaveBalance.tenant_id == user.tenant_id,
            DBLeaveBalance.year == current_year
        ).first()

        used_days = float(balance.used_days) if balance else 0.0

        if "annual" in lt.name.lower():
            hire_date = date.today()
            if db_user.doj:
                try:
                    hire_date = datetime.strptime(db_user.doj, "%Y-%m-%d").date()
                except ValueError:
                    pass
            from wps_backend.leave_engine import calculate_annual_leave_accrual
            accrued_days = calculate_annual_leave_accrual(hire_date, date.today())
        else:
            accrued_days = float(lt.annual_entitlement_days)

        # Update or create the balance in the db
        if not balance:
            balance = DBLeaveBalance(
                id=str(uuid.uuid4()),
                user_id=userId,
                leave_type_id=lt.id,
                tenant_id=user.tenant_id,
                accrued_days=accrued_days,
                used_days=0.0,
                year=current_year
            )
            db.add(balance)
        else:
            balance.accrued_days = accrued_days
            db.add(balance)

        remaining_days = accrued_days - used_days
        balances.append({
            "leaveTypeId": lt.id,
            "leaveTypeName": lt.name,
            "accruedDays": accrued_days,
            "usedDays": used_days,
            "remainingDays": remaining_days,
            "isPaid": lt.is_paid,
            "region": lt.region,
            "year": current_year
        })

    db.commit()
    return {"balances": balances}


@app.post("/api/v1/leave/{requestId}/approve")
def approve_leave_request(
    requestId: str,
    payload: LeaveApprovePayload,
    user: UserContext = Depends(RequirePermission("ALL")),
    db: Session = Depends(get_db)
):
    req = db.query(DBLeaveRequest).filter(DBLeaveRequest.id == requestId, DBLeaveRequest.tenant_id == user.tenant_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Leave request not found")

    # Enforce Segregation of Duties - Self-approval check
    allow_self_approval = os.getenv("ALLOW_SELF_APPROVAL", "false").lower() == "true"
    if not allow_self_approval:
        if req.user_id == user.id:
            raise HTTPException(status_code=403, detail="Forbidden: Self-approval is not allowed")

    status_lower = payload.status.lower()
    if status_lower not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status. Must be 'approved' or 'rejected'")

    if req.status != "pending":
        raise HTTPException(status_code=400, detail="Leave request has already been processed")

    req.status = status_lower
    req.approver_id = user.id

    if status_lower == "approved":
        duration = (req.end_date - req.start_date).days + 1
        year = req.start_date.year
        balance = db.query(DBLeaveBalance).filter(
            DBLeaveBalance.user_id == req.user_id,
            DBLeaveBalance.leave_type_id == req.leave_type_id,
            DBLeaveBalance.tenant_id == user.tenant_id,
            DBLeaveBalance.year == year
        ).first()

        if not balance:
            # calculate accrued_days if no balance row exists yet
            leave_type = db.query(DBLeaveType).filter(DBLeaveType.id == req.leave_type_id).first()
            accrued_days = float(leave_type.annual_entitlement_days) if leave_type else 0.0
            if leave_type and "annual" in leave_type.name.lower():
                db_user = db.query(DBUser).filter(DBUser.id == req.user_id).first()
                hire_date = date.today()
                if db_user and db_user.doj:
                    try:
                        hire_date = datetime.strptime(db_user.doj, "%Y-%m-%d").date()
                    except ValueError:
                        pass
                from wps_backend.leave_engine import calculate_annual_leave_accrual
                accrued_days = calculate_annual_leave_accrual(hire_date, date.today())

            balance = DBLeaveBalance(
                id=str(uuid.uuid4()),
                user_id=req.user_id,
                leave_type_id=req.leave_type_id,
                tenant_id=user.tenant_id,
                accrued_days=accrued_days,
                used_days=float(duration),
                year=year
            )
            db.add(balance)
        else:
            balance.used_days = float(balance.used_days) + float(duration)
            db.add(balance)

    # Write cryptographic WORM audit log
    action = "APPROVE_LEAVE_REQUEST" if status_lower == "approved" else "REJECT_LEAVE_REQUEST"
    write_cryptographic_audit_log(
        actor_id=user.id,
        action=action,
        resource=req.id,
        details={"requestId": req.id, "status": status_lower, "approverId": user.id},
        tenant_id=user.tenant_id,
        db=db
    )
    db.commit()
    db.refresh(req)

    return {
        "id": req.id,
        "userId": req.user_id,
        "leaveTypeId": req.leave_type_id,
        "tenantId": req.tenant_id,
        "startDate": req.start_date.isoformat(),
        "endDate": req.end_date.isoformat(),
        "status": req.status,
        "approverId": req.approver_id,
        "requestedAt": req.requested_at.isoformat()
    }


@app.get("/api/v1/leave/calendar")
def get_leave_calendar(
    user: UserContext = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    requests = db.query(DBLeaveRequest).filter(
        DBLeaveRequest.tenant_id == user.tenant_id
    ).order_by(DBLeaveRequest.start_date.asc()).all()

    return [{
        "id": r.id,
        "userId": r.user_id,
        "userName": r.user.name if r.user else "Unknown",
        "leaveTypeId": r.leave_type_id,
        "leaveTypeName": r.leave_type.name if r.leave_type else "Unknown",
        "startDate": r.start_date.isoformat(),
        "endDate": r.end_date.isoformat(),
        "status": r.status,
        "approverId": r.approver_id,
        "requestedAt": r.requested_at.isoformat()
    } for r in requests]

@app.post("/api/crm/leads")
def create_crm_lead(
    request: CRMLeadCreateRequest,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    lead_code = generate_crm_lead_code(
        user["tenant_id"],
        db
    )

    lead = DBCRMLead(
        id=str(uuid.uuid4()),
        lead_code=lead_code,
        company_name=request.companyName,
        contact_name=request.contactName,
        contact_email=request.contactEmail,
        contact_phone=request.contactPhone,
        source=request.source,
        industry=request.industry,
        location=request.location,
        deal_value=Decimal(str(request.dealValue or 0)),
        currency=request.currency or "AED",
        notes=request.notes,
        tenant_id=user["tenant_id"]
    )

    db.add(lead)
    db.commit()
    db.refresh(lead)

    return {
        "success": True,
        "leadId": lead.id,
        "leadCode": lead.lead_code
    }


# Include self-service router
from wps_backend.self_service import router as self_service_router
app.include_router(self_service_router)
