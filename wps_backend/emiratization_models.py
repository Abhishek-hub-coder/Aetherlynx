import uuid
from datetime import date, datetime
from enum import Enum
from typing import Optional, List
from decimal import Decimal
from pydantic import BaseModel, Field
from sqlalchemy import Column, String, Date, DateTime, Boolean, Numeric, ForeignKey, Enum as SQLEnum, Integer, JSON
from sqlalchemy.orm import relationship
from wps_backend.database import Base

class JobCategory(str, Enum):
    ENGINEERING = "engineering"
    INFORMATION_TECHNOLOGY = "information_technology"
    FINANCE_ACCOUNTING = "finance_accounting"
    LEGAL = "legal"
    HUMAN_RESOURCES = "human_resources"
    BANKING_FINANCIAL_SERVICES = "banking_financial_services"
    TELECOMMUNICATIONS = "telecommunications"
    HEALTHCARE = "healthcare"
    MANAGEMENT = "management"
    OPERATIONS = "operations"
    SALES_MARKETING = "sales_marketing"
    ADMINISTRATIVE = "administrative"
    TECHNICAL_SUPPORT = "technical_support"
    OTHER = "other"

# --- SQLAlchemy Models ---

class DBEmiratiEmployee(Base):
    __tablename__ = "emirati_employees"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False, unique=True, index=True)
    is_uae_national = Column(Boolean, nullable=False, default=True)
    emirates_id = Column(String, nullable=False, unique=True)
    mohre_nafis_id = Column(String, nullable=True) # Nafis registration code
    job_category = Column(SQLEnum(JobCategory), nullable=False)
    division = Column(String, nullable=False)
    salary_aed = Column(Numeric(15, 2), nullable=False)
    nafis_subsidy_eligible = Column(Boolean, nullable=False, default=False)
    nafis_subsidy_monthly_aed = Column(Numeric(15, 2), nullable=False, default=0.00)
    nafis_subsidy_start_date = Column(Date, nullable=True)
    nafis_subsidy_end_date = Column(Date, nullable=True)
    training_subsidy_claimed_ytd = Column(Numeric(15, 2), nullable=False, default=0.00)

    employee = relationship("DBEmployee")


class DBEmiratizationQuota(Base):
    __tablename__ = "emiratization_quotas"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String, nullable=False, default="default-company")
    year = Column(Integer, nullable=False)
    quarter = Column(Integer, nullable=False) # 1-4
    job_category = Column(SQLEnum(JobCategory), nullable=False)
    total_employees_in_category = Column(Integer, nullable=False, default=0)
    emirati_employees_in_category = Column(Integer, nullable=False, default=0)
    required_percentage = Column(Numeric(5, 2), nullable=False)
    required_count = Column(Integer, nullable=False, default=0)
    actual_count = Column(Integer, nullable=False, default=0)
    shortfall = Column(Integer, nullable=False, default=0)
    fine_exposure_aed = Column(Numeric(15, 2), nullable=False, default=0.00)
    subsidy_receivable_aed = Column(Numeric(15, 2), nullable=False, default=0.00)
    net_compliance_cost_aed = Column(Numeric(15, 2), nullable=False, default=0.00)
    status = Column(String, nullable=False) # compliant | at_risk | non_compliant


class DBEmiratiHirePipeline(Base):
    __tablename__ = "emirati_hire_pipelines"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    candidate_name_en = Column(String, nullable=False)
    candidate_name_ar = Column(String, nullable=False)
    emirates_id = Column(String, nullable=False, unique=True)
    target_job_category = Column(SQLEnum(JobCategory), nullable=False)
    target_salary_aed = Column(Numeric(15, 2), nullable=False)
    nafis_registration_confirmed = Column(Boolean, nullable=False, default=False)
    interview_stage = Column(String, nullable=False) # e.g. "Screening", "Technical", "Offer"
    target_start_date = Column(Date, nullable=False)
    quota_gap_this_would_fill = Column(String, nullable=False) # Job Category + Quarter
    recruiter_notes = Column(String, nullable=True)


# --- Pydantic Schemas ---

class EmiratiHirePipelineCreate(BaseModel):
    candidate_name_en: str
    candidate_name_ar: str
    emirates_id: str
    target_job_category: JobCategory
    target_salary_aed: Decimal
    nafis_registration_confirmed: bool
    interview_stage: str
    target_start_date: date
    quota_gap_this_would_fill: str
    recruiter_notes: Optional[str] = None

class EmiratiEmployeeResponse(BaseModel):
    employee_id: str
    is_uae_national: bool
    emirates_id: str
    mohre_nafis_id: Optional[str] = None
    job_category: JobCategory
    division: str
    salary_aed: Decimal
    nafis_subsidy_eligible: bool
    nafis_subsidy_monthly_aed: Decimal
    nafis_subsidy_start_date: Optional[date] = None
    nafis_subsidy_end_date: Optional[date] = None
    training_subsidy_claimed_ytd: Decimal

    class Config:
        from_attributes = True

class QuotaBreakdown(BaseModel):
    job_category: JobCategory
    total_employees_in_category: int
    emirati_employees_in_category: int
    required_percentage: Decimal
    required_count: int
    actual_count: int
    shortfall: int
    fine_exposure_aed: Decimal
    subsidy_receivable_aed: Decimal
    net_compliance_cost_aed: Decimal
    status: str

class EmiratiizationReport(BaseModel):
    company_id: str
    year: int
    quarter: int
    overall_compliance_percentage: Decimal
    total_fine_exposure_aed: Decimal
    total_subsidy_receivable_aed: Decimal
    net_cost_aed: Decimal
    categories: List[QuotaBreakdown]
