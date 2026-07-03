import uuid
from decimal import Decimal
from datetime import date, datetime
from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import Column, String, Integer, Numeric, Date, DateTime, Enum as SQLEnum, ForeignKey, JSON, Boolean, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import relationship, synonym
from wps_backend.database import Base

# --- Enums ---
class EmploymentStatus(str, Enum):
    ACTIVE = "ACTIVE"
    TERMINATED = "TERMINATED"
    ON_LEAVE = "ON_LEAVE"

class PayrollRunStatus(str, Enum):
    DRAFT = "DRAFT"
    VALIDATED = "VALIDATED"
    SUBMITTED = "SUBMITTED"
    CONFIRMED = "CONFIRMED"
    FAILED = "FAILED"

class ValidationStatus(str, Enum):
    VALID = "VALID"
    BLOCKED = "BLOCKED"
    WARNING = "WARNING"

class ErrorSeverity(str, Enum):
    BLOCKING = "BLOCKING"
    WARNING = "WARNING"

class WPSErrorCode(str, Enum):
    SALARY_BELOW_CONTRACT = "WPS-001"
    VISA_EXPIRED = "WPS-002"
    LABOUR_CARD_EXPIRED = "WPS-003"
    EMPLOYEE_TERMINATED = "WPS-004"
    INVALID_BANK_CODE = "WPS-005"
    INVALID_IBAN_FORMAT = "WPS-006"
    DUPLICATE_EMPLOYEE = "WPS-007"
    PARTIAL_SALARY = "WPS-008"
    LATE_SUBMISSION_RISK = "WPS-009"
    VISA_EXPIRING_SOON = "WPS-010"
    SALARY_INCREASE_UNRECORDED = "WPS-011"
    NEW_EMPLOYEE_MISSING_MOHRE = "WPS-012"

# --- SQLAlchemy Models ---
class DBEmployee(Base):
    __tablename__ = "employees"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    mohre_labour_card_number = Column(String, unique=True, index=True, nullable=True)
    full_name_en = Column(String, nullable=False)
    full_name_ar = Column(String, nullable=False)
    bank_code = Column(String, nullable=False)
    iban = Column(String, nullable=False)
    basic_salary_aed = Column(Numeric(15, 2), nullable=False)
    housing_allowance_aed = Column(Numeric(15, 2), nullable=False)
    visa_expiry = Column(Date, nullable=False)
    labour_card_expiry = Column(Date, nullable=False)
    emirates_id_expiry = Column(Date, nullable=False)
    employment_status = Column(SQLEnum(EmploymentStatus), nullable=False, default=EmploymentStatus.ACTIVE)
    nationality = Column(String, nullable=False)
    job_title_en = Column(String, nullable=False)
    job_title_ar = Column(String, nullable=False)
    department = Column(String, nullable=False)
    hire_date = Column(Date, nullable=False)
    termination_date = Column(Date, nullable=True)
    dependants = Column(JSON, nullable=True) # list of dicts: [{"name": str, "relationship": str, "dob": str}]
    state = Column(String, nullable=True)  # Employee's work state (e.g., 'Maharashtra')

    @property
    def total_contracted_salary_aed(self) -> Decimal:
        return Decimal(self.basic_salary_aed) + Decimal(self.housing_allowance_aed)


class DBWPSPayrollRun(Base):
    __tablename__ = "wps_payroll_runs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    run_month = Column(String, nullable=False) # YYYY-MM
    generated_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    submitted_at = Column(DateTime, nullable=True)
    bank_submission_reference = Column(String, nullable=True)
    status = Column(SQLEnum(PayrollRunStatus), nullable=False, default=PayrollRunStatus.DRAFT)
    region = Column(String, nullable=False, default='UAE')  # 'UAE' or 'India'
    total_employees = Column(Integer, nullable=False, default=0) # Total lines
    total_amount_aed = Column(Numeric(15, 2), nullable=False, default=0.00)
    error_count = Column(Integer, nullable=False, default=0)
    warning_count = Column(Integer, nullable=False, default=0)

    lines = relationship(
        "DBWPSPayrollLine", back_populates="run", cascade="all, delete-orphan")


class DBWPSPayrollLine(Base):
    __tablename__ = "wps_payroll_lines"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id = Column(String, ForeignKey("wps_payroll_runs.id"), nullable=False)
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False)
    transfer_amount_aed = Column(Numeric(15, 2), nullable=False)
    payment_date = Column(Date, nullable=False)
    validation_status = Column(SQLEnum(ValidationStatus), nullable=False, default=ValidationStatus.VALID)
    validation_errors = Column(JSON, nullable=True) # list of error dicts
    wps_reference_number = Column(String, nullable=True)

    run = relationship("DBWPSPayrollRun", back_populates="lines")
    employee = relationship("DBEmployee")

class DBAlertConfiguration(Base):
    __tablename__ = "alert_configurations"

    id = Column(String, primary_key=True, default="global")
    alert_day_7 = Column(Column(JSON).type, nullable=False, default=True)
    alert_day_9 = Column(Column(JSON).type, nullable=False, default=True)
    channels = Column(JSON, nullable=False) # list of "EMAIL", "WHATSAPP", "SLACK"
    recipients = Column(JSON, nullable=False) # list of email strings

class DBAuditTrail(Base):
    __tablename__ = "wps_audit_trails"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id = Column(String, nullable=False)
    action = Column(String, nullable=False)
    performed_by = Column(String, nullable=False)
    timestamp = Column(DateTime, nullable=False, default=datetime.utcnow)
    payload = Column(JSON, nullable=True)

class DBGratuityAccrual(Base):
    __tablename__ = "gratuity_accruals"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False)
    accrual_date = Column(Date, nullable=False)
    accrued_amount_aed = Column(Numeric(15, 2), nullable=False)
    jurisdiction = Column(String, nullable=False)

    employee = relationship("DBEmployee")

# --- Pydantic Schemas ---
class WPSValidationError(BaseModel):
    employee_id: Optional[str] = None
    error_code: WPSErrorCode
    severity: ErrorSeverity
    field_name: Optional[str] = None
    current_value: Optional[str] = None
    required_value: Optional[str] = None
    description_en: str
    description_ar: str
    suggested_fix: str

class EmployeeCreate(BaseModel):
    mohre_labour_card_number: Optional[str] = None
    full_name_en: str
    full_name_ar: str
    bank_code: str
    iban: str
    basic_salary_aed: Decimal
    housing_allowance_aed: Decimal
    visa_expiry: date
    labour_card_expiry: date
    emirates_id_expiry: date
    employment_status: EmploymentStatus = EmploymentStatus.ACTIVE
    nationality: str
    job_title_en: str
    job_title_ar: str
    department: str
    hire_date: date
    termination_date: Optional[date] = None

class PayrollRunCreate(BaseModel):
    run_month: str = Field(..., pattern=r"^\d{4}-\d{2}$") # YYYY-MM
    employees: List[str] # List of employee UUID strings
    payment_date: date

class AlertConfigSchema(BaseModel):
    alert_day_7: bool
    alert_day_9: bool
    channels: List[str]
    recipients: List[str]

# --- DBTermination SQLAlchemy Model ---
class DBTermination(Base):
    __tablename__ = "terminations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False)
    termination_type = Column(String, nullable=False)  # limited_contract_end, resignation, mutual_agreement, redundancy, termination_for_cause, awol
    reason = Column(String, nullable=True)
    last_working_date = Column(Date, nullable=False)
    outstanding_salary_aed = Column(Numeric(15, 2), nullable=False, default=0.0)
    gratuity_calculated_aed = Column(Numeric(15, 2), nullable=False, default=0.0)
    notice_pay_aed = Column(Numeric(15, 2), nullable=False, default=0.0)
    status = Column(String, nullable=False, default="IN_PROGRESS")  # IN_PROGRESS, COMPLETED
    steps = Column(JSON, nullable=False)  # List of step dictionaries
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    employee = relationship("DBEmployee")

# --- Pydantic Schemas for Termination ---
class TerminationAssessRiskRequest(BaseModel):
    employee_id: str
    termination_type: str
    reason: Optional[str] = ""
    last_working_date: date
    outstanding_salary_aed: Decimal
    gratuity_calculated_aed: Decimal
    investigation_conducted: Optional[bool] = False
    notice_issued: Optional[bool] = False
    employee_responded: Optional[bool] = False
    passport_returned: Optional[bool] = False

class TerminationInitiateRequest(BaseModel):
    employee_id: str
    termination_type: str
    reason: Optional[str] = ""
    last_working_date: date
    outstanding_salary_aed: Decimal
    gratuity_calculated_aed: Decimal
    investigation_conducted: Optional[bool] = False
    notice_issued: Optional[bool] = False
    employee_responded: Optional[bool] = False
    passport_returned: Optional[bool] = False

# --- DBInsurancePolicy and DBInsuranceTask Models ---
class DBInsurancePolicy(Base):
    __tablename__ = "insurance_policies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False, index=True)
    provider_name = Column(String, nullable=False)  # Daman, AXA, Oman Insurance, MetLife, etc.
    policy_number = Column(String, nullable=False)
    card_number = Column(String, nullable=False)
    plan_type = Column(String, nullable=False)  # EBP, Enhanced, Premium
    emirate_compliance = Column(JSON, nullable=False)  # ["dubai_dha", "abudhabi_doh"]
    coverage_start_date = Column(Date, nullable=False)
    coverage_end_date = Column(Date, nullable=False)
    premium_annual_aed = Column(Numeric(15, 2), nullable=False)
    employer_paid_aed = Column(Numeric(15, 2), nullable=False)
    employee_paid_aed = Column(Numeric(15, 2), nullable=False)
    covers_dependants = Column(Boolean, nullable=False, default=False)
    dependants_covered = Column(JSON, nullable=True)  # [{"name": str, "relationship": str, "dob": str, "coverage_end": str}]
    status = Column(String, nullable=False, default="ACTIVE")  # ACTIVE, EXPIRING_30_DAYS, EXPIRING_7_DAYS, EXPIRED, GRACE_PERIOD, CANCELLED
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    employee = relationship("DBEmployee")

class DBInsuranceTask(Base):
    __tablename__ = "insurance_tasks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False)
    task_name = Column(String, nullable=False)  # "Insurance Required"
    status = Column(String, nullable=False, default="PENDING")  # PENDING, COMPLETED
    due_date = Column(Date, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    employee = relationship("DBEmployee")

class MigrationAnchor(Base):
    __tablename__ = "migration_anchors"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False, index=True)
    from_region = Column(String, nullable=False)   # e.g. "me-central-1"
    to_region = Column(String, nullable=False)    # e.g. "ap-south-1"
    anchor_hash = Column(String(64), nullable=False)  # final hash from source region
    migrated_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    tenant = relationship("DBTenant")

# --- Pydantic Schemas for Medical Insurance ---
class InsurancePolicyCreate(BaseModel):
    employee_id: str
    provider_name: str
    policy_number: str
    card_number: str
    plan_type: str
    emirate_compliance: List[str]
    coverage_start_date: date
    coverage_end_date: date
    premium_annual_aed: Decimal
    employer_paid_aed: Decimal
    employee_paid_aed: Decimal
    covers_dependants: bool
    dependants_covered: Optional[List[dict]] = []
    status: Optional[str] = "ACTIVE"

# --- DBVATTransaction SQLAlchemy Model ---
class DBVATTransaction(Base):
    __tablename__ = "vat_transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    transaction_type = Column(String, nullable=False)  # TAXABLE, EXEMPT, ZERO_RATED
    direction = Column(String, nullable=False, default="INPUT")  # INPUT, OUTPUT
    description = Column(String, nullable=False)
    supplier_trn = Column(String, nullable=True)
    customer_trn = Column(String, nullable=True)
    amount_aed = Column(Numeric(15, 2), nullable=False)
    vat_amount_aed = Column(Numeric(15, 2), nullable=False)
    total_aed = Column(Numeric(15, 2), nullable=False)
    invoice_number = Column(String, unique=True, index=True, nullable=False)
    supply_date = Column(Date, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

# --- Pydantic Schemas for VAT compliance ---
class VATTransactionCreate(BaseModel):
    transaction_type: str
    direction: Optional[str] = "INPUT"
    description: str
    supplier_trn: Optional[str] = None
    customer_trn: Optional[str] = None
    amount_aed: Decimal
    supply_date: date
    invoice_number: Optional[str] = None

# --- DBContactSubmission SQLAlchemy Model ---
class DBContactSubmission(Base):
    __tablename__ = "contact_submissions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    location = Column(String, nullable=True)
    company_name = Column(String, nullable=False)
    company_size = Column(String, nullable=False)
    message = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

# --- Pydantic Schemas for Contact Submission ---
class ContactSubmissionCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    company_name: str
    company_size: str
    message: str

# --- Consolidated Auth, Rewards, & Audit Models ---
class DBTenant(Base):
    __tablename__ = "tenants"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, index=True, nullable=False)
    api_key = Column(String, unique=True, index=True, nullable=False)
    audit_log_retention = Column(String, nullable=False, default="indefinite")
    india_config = Column(JSON, nullable=False, default='{}')  # JSON config for India statutory flags
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

class DBRole(Base):
    __tablename__ = "roles"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, index=True, nullable=False)
    permissions = Column(String, nullable=False) # JSON array as string

class DBUser(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    emp_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    department = Column(String, nullable=False)
    role_id = Column(String, ForeignKey("roles.id"), nullable=False)
    password_hash = Column(String, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    status = Column(String, nullable=False, default="Active")
    doj = Column(String, nullable=False, default="")
    manager = Column(String, nullable=False, default="")
    emp_type = Column(String, nullable=False, default="Full-Time")
    ctc = Column(Integer, nullable=False, default=0)
    location = Column(String, nullable=False, default="Bangalore HQ")
    phone = Column(String, nullable=True)
    address = Column(String, nullable=True)
    emergency_contact = Column(String, nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    role = relationship("DBRole")
    tenant = relationship("DBTenant")

class DBRequestedTransaction(Base):
    __tablename__ = "requested_transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    amount = Column(Numeric(15, 2), nullable=False)
    category = Column(String, nullable=False)
    description = Column(String, nullable=False)
    status = Column(String, nullable=False, default="PENDING")
    requested_by_id = Column(String, ForeignKey("users.id"), nullable=False)
    approved_by_id = Column(String, ForeignKey("users.id"), nullable=True)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    requested_by = relationship("DBUser", foreign_keys=[requested_by_id])
    approved_by = relationship("DBUser", foreign_keys=[approved_by_id])
    tenant = relationship("DBTenant")

class DBAuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    actor_id = Column(String, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)
    resource = Column(String, nullable=True)
    details = Column(String, nullable=False) # JSON string
    ip_address = Column(String, nullable=True)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    timestamp = Column(DateTime, nullable=False, default=datetime.utcnow)
    cryptographic_hash = Column(String, nullable=True)

    actor = relationship("DBUser")
    tenant = relationship("DBTenant")

class DBPolicy(Base):
    __tablename__ = "policies"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    status = Column(String, nullable=False, default="ACTIVE")
    enacted_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    tenant = relationship("DBTenant")

class DBRewardClaim(Base):
    __tablename__ = "reward_claims"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    points = Column(Integer, nullable=False)
    date = Column(String, nullable=False)
    status = Column(String, nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    tenant = relationship("DBTenant")

class DBIncentiveCampaign(Base):
    __tablename__ = "incentive_campaigns"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    dept = Column(String, nullable=False)
    award = Column(String, nullable=False)
    progress = Column(Integer, nullable=False)
    desc = Column(String, nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    tenant = relationship("DBTenant")

class DBSocialWallPost(Base):
    __tablename__ = "social_wall_posts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    sender = Column(String, nullable=False)
    recipient = Column(String, nullable=False)
    badge = Column(String, nullable=False)
    badge_name = Column(String, nullable=False)
    message = Column(String, nullable=False)
    likes = Column(Integer, nullable=False, default=0)
    theme = Column(String, nullable=False, default="classic")
    date = Column(String, nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    tenant = relationship("DBTenant")

class DBDepartmentBudget(Base):
    __tablename__ = "department_budgets"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    allocated = Column(Integer, nullable=False)
    disbursed = Column(Integer, nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    tenant = relationship("DBTenant")

class DBLeaveType(Base):
    __tablename__ = "leave_types"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, index=True, nullable=False)
    annual_entitlement_days = Column(Integer, nullable=False)
    is_paid = Column(Boolean, nullable=False, default=True)
    region = Column(String, nullable=False)

class DBLeaveBalance(Base):
    __tablename__ = "leave_balances"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    leave_type_id = Column(String, ForeignKey("leave_types.id"), nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    accrued_days = Column(Numeric(5, 2), nullable=False, default=0.0)
    used_days = Column(Numeric(5, 2), nullable=False, default=0.0)
    year = Column(Integer, nullable=False)

    user = relationship("DBUser")
    leave_type = relationship("DBLeaveType")
    tenant = relationship("DBTenant")

class DBLeaveRequest(Base):
    __tablename__ = "leave_requests"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    leave_type_id = Column(String, ForeignKey("leave_types.id"), nullable=False)
    tenant_id = Column(String, ForeignKey("tenants.id"), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    status = Column(String, nullable=False, default="pending")  # pending, approved, rejected
    approver_id = Column(String, ForeignKey("users.id"), nullable=True)
    requested_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    user = relationship("DBUser", foreign_keys=[user_id])
    leave_type = relationship("DBLeaveType")
    tenant = relationship("DBTenant")
    approver = relationship("DBUser", foreign_keys=[approver_id])

class DBPublicHoliday(Base):
    __tablename__ = "public_holidays"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    region = Column(String, nullable=False)
    emirate = Column(String, nullable=True)  # e.g. Abu Dhabi, Dubai
    date = Column(Date, nullable=False, index=True)
    name = Column(String, nullable=False)

class DBTrackedDocument(Base):
    __tablename__ = "tracked_documents"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False, index=True)  # Employee ID (corresponds to userId)
    employee_id = synonym("user_id")
    tenant_id = Column(String, nullable=True, index=True, default="default-company")  # Tenant ID (corresponds to tenantId)
    region = Column(String, nullable=True, index=True, default="me-central-1")  # Regional code, e.g. 'me-central-1' or 'ap-south-1'
    document_type = Column(String, nullable=False, index=True)  # Unified documentType string
    issue_date = Column(Date, nullable=False)
    expiry_date = Column(Date, nullable=False)
    reminder_days_before = Column(Integer, nullable=False, default=30)
    status = Column(String, nullable=False, default="valid")  # valid, expiring_soon, critical, expired, cancelled, under_renewal

    # --- UAE-Specific Optional Columns (Designed to be NULL for India-region rows) ---
    document_number = Column(String, nullable=True)  # Required for UAE compliance checking
    issuing_authority = Column(String, nullable=True)  # e.g. GDRFA, MOHRE, ICA, etc.
    issuing_emirate = Column(String, nullable=True)  # e.g. Dubai, Abu Dhabi, etc.
    file_path = Column(String, nullable=True)  # AES encrypted local/S3 path
    file_mime_type = Column(String, nullable=True)
    gdrfa_verified = Column(Boolean, nullable=False, default=False)
    gdrfa_last_checked = Column(DateTime, nullable=True)
    renewal_state = Column(String, nullable=False, default="NOT_STARTED")  # NOT_STARTED, INITIATED, IN_PROGRESS, etc.
    renewal_initiated_date = Column(Date, nullable=True)
    renewal_completed_date = Column(Date, nullable=True)
    notes = Column(String, nullable=True)
    created_by = Column(String, nullable=True)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    @property
    def document_type_value(self):
        """Helper to get value for legacy checks."""
        return self.document_type

DBEmployeeDocument = DBTrackedDocument

class DBPendingRegulatoryReview(Base):
    __tablename__ = "pending_regulatory_reviews"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    raw_text = Column(Text, nullable=False)
    source_regulator = Column(String, nullable=True)
    error_message = Column(String, nullable=True)
    failed_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    status = Column(String, nullable=False, default="pending_review")

class DBPayslip(Base):
    __tablename__ = "payslips"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False, index=True)
    tenant_id = Column(String, nullable=False, index=True)
    region = Column(String, nullable=False)  # 'UAE' or 'India'
    period_month = Column(Integer, nullable=False)
    period_year = Column(Integer, nullable=False)
    gross_salary = Column(Numeric(15, 2), nullable=False)
    deductions = Column(JSON, nullable=False)  # map of deduction name to amount
    net_salary = Column(Numeric(15, 2), nullable=False)
    generated_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    pdf_path = Column(String, nullable=False)

class DBProfessionalTaxSlab(Base):
    __tablename__ = "professional_tax_slabs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    state = Column(String, nullable=False)
    salary_from = Column(Numeric(15, 2), nullable=False)
    salary_to = Column(Numeric(15, 2), nullable=True)
    amount = Column(Numeric(15, 2), nullable=False)  # monthly PT amount
    verified = Column(Boolean, nullable=False, default=False)
    source_note = Column(String, nullable=True)  # source status note
    source_url = Column(String, nullable=True)
    source_date = Column(Date, nullable=True)

class DBMinimumWage(Base):
    __tablename__ = "minimum_wage"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    state = Column(String, nullable=False)
    salary_from = Column(Numeric(15, 2), nullable=False)
    salary_to = Column(Numeric(15, 2), nullable=True)
    amount = Column(Numeric(15, 2), nullable=False)  # monthly minimum wage
    verified = Column(Boolean, nullable=False, default=False)
    source_note = Column(String, nullable=True)  # source status note
    source_url = Column(String, nullable=True)
    source_date = Column(Date, nullable=True)

class DBLevySlab(Base):
    __tablename__ = "levy_slabs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    state = Column(String, nullable=False)
    salary_from = Column(Numeric(15, 2), nullable=False)
    salary_to = Column(Numeric(15, 2), nullable=True)
    amount = Column(Numeric(15, 2), nullable=False)  # monthly levy amount
    verified = Column(Boolean, nullable=False, default=False)
    source_note = Column(String, nullable=True)  # source status note
    source_url = Column(String, nullable=True)
    source_date = Column(Date, nullable=True)

class DBTDSSlab(Base):
    __tablename__ = "tds_new_regime_slabs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    state = Column(String, nullable=False)
    salary_from = Column(Numeric(15, 2), nullable=False)
    salary_to = Column(Numeric(15, 2), nullable=True)
    rate = Column(Numeric(5, 2), nullable=False)  # percentage rate e.g., 10.00 for 10%
    verified = Column(Boolean, nullable=False, default=False)
    source_note = Column(String, nullable=True)  # source status note
    source_url = Column(String, nullable=True)
    source_date = Column(Date, nullable=True)

 # --- CRM Enums ---

class CRMLeadStage(str, Enum):
    NEW          = "New"
    CONTACTED    = "Contacted"
    QUALIFIED    = "Qualified"
    PROPOSAL     = "Proposal"
    NEGOTIATION  = "Negotiation"
    WON          = "Won"
    LOST         = "Lost"


class CRMActivityType(str, Enum):
    CALL       = "Call"
    MEETING    = "Meeting"
    NOTE       = "Note"
    FOLLOWUP   = "Follow-up"


# --- CRM Models ---

class DBCRMLeadCounter(Base):
    """
    One row per tenant. Provides atomic sequential
    lead code generation without race conditions.
    Replaces the count()-based pattern used elsewhere.
    """
    __tablename__ = "crm_lead_counters"

    tenant_id  = Column(String, ForeignKey("tenants.id"), primary_key=True)
    next_val   = Column(Integer, nullable=False, default=1)
    tenant     = relationship("DBTenant")


class DBCRMLead(Base):
    __tablename__ = "crm_leads"

    id             = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_code      = Column(String, nullable=False)           # CRM-000001, human-readable, tenant-scoped
    company_name   = Column(String, nullable=False)
    contact_name   = Column(String, nullable=False)
    contact_email  = Column(String, nullable=False)           # PII — tenant-isolated in regional DB
    contact_phone  = Column(String, nullable=True)            # PII — tenant-isolated in regional DB
    source         = Column(String, nullable=False, default="Website")
    stage          = Column(
                        SQLEnum(CRMLeadStage),
                        nullable=False,
                        default=CRMLeadStage.NEW
                    )
    assigned_to_id = Column(String, ForeignKey("users.id"), nullable=True)
    deal_value     = Column(Numeric(15, 2), nullable=False, default=Decimal("0.00"))
    currency       = Column(String, nullable=False, default="AED")
    industry       = Column(String, nullable=True)
    location       = Column(String, nullable=True)
    notes          = Column(Text, nullable=True)
    followup_date  = Column(Date, nullable=True)              # addressed from plan review
    tenant_id      = Column(String, ForeignKey("tenants.id"), nullable=False)
    created_at     = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at     = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    tenant      = relationship("DBTenant")
    assigned_to = relationship("DBUser")
    activities  = relationship(
                    "DBCRMActivity",
                    back_populates="lead",
                    cascade="all, delete-orphan"
                  )
    assignments = relationship(
                    "DBCRMLeadAssignment",
                    back_populates="lead",
                    cascade="all, delete-orphan"
                  )


class DBCRMActivity(Base):
    __tablename__ = "crm_activities"

    id              = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id         = Column(String, ForeignKey("crm_leads.id"), nullable=False)
    activity_type   = Column(
                        SQLEnum(CRMActivityType),
                        nullable=False,
                        default=CRMActivityType.NOTE
                      )
    description     = Column(Text, nullable=False)
    performed_by_id = Column(String, ForeignKey("users.id"), nullable=False)
    tenant_id       = Column(String, ForeignKey("tenants.id"), nullable=False)
    timestamp       = Column(DateTime, nullable=False, default=datetime.utcnow)

    lead         = relationship("DBCRMLead", back_populates="activities")
    performed_by = relationship("DBUser")
    tenant       = relationship("DBTenant")


class DBCRMLeadAssignment(Base):
    """
    Full assignment history — every time a lead
    changes hands is recorded here.
    Resolves the plan inconsistency flagged in review.
    """
    __tablename__ = "crm_lead_assignments"

    id             = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id        = Column(String, ForeignKey("crm_leads.id"), nullable=False)
    assigned_to_id = Column(String, ForeignKey("users.id"), nullable=False)
    assigned_by_id = Column(String, ForeignKey("users.id"), nullable=False)
    tenant_id      = Column(String, ForeignKey("tenants.id"), nullable=False)
    assigned_at    = Column(DateTime, nullable=False, default=datetime.utcnow)

    lead        = relationship("DBCRMLead", back_populates="assignments")
    assigned_to = relationship("DBUser", foreign_keys=[assigned_to_id])
    assigned_by = relationship("DBUser", foreign_keys=[assigned_by_id])
    tenant      = relationship("DBTenant")