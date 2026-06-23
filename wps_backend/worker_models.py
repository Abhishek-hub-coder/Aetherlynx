import uuid
from datetime import datetime, date
from sqlalchemy import Column, String, Integer, Date, DateTime, Boolean, ForeignKey, Numeric, JSON
from sqlalchemy.orm import relationship
from wps_backend.database import Base

class DBWorkerProfile(Base):
    __tablename__ = "worker_profiles"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = Column(String, ForeignKey("employees.id"), nullable=False, unique=True, index=True)
    emirates_id = Column(String, nullable=False, unique=True)
    pin_hash = Column(String, nullable=False) # Store encrypted/hashed 4-digit PIN
    failed_attempts = Column(Integer, nullable=False, default=0)
    is_locked = Column(Boolean, nullable=False, default=False)
    language_preference = Column(String, nullable=False, default="en-AE")
    
    employee = relationship("DBEmployee")


class DBWorkerGrievance(Base):
    __tablename__ = "worker_grievances"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    worker_id = Column(String, nullable=False, index=True)
    category = Column(String, nullable=False)
    description = Column(String, nullable=False)
    preferred_contact = Column(String, nullable=False)
    is_anonymous = Column(Boolean, nullable=False, default=False)
    reference_number = Column(String, nullable=False, unique=True)
    status = Column(String, nullable=False, default="PENDING") # PENDING, INVESTIGATING, RESOLVED
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    ip_address = Column(String, nullable=False)
    escalated = Column(Boolean, nullable=False, default=False)


class DBWorkerNotification(Base):
    __tablename__ = "worker_notifications"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    worker_id = Column(String, nullable=False, index=True)
    title = Column(String, nullable=False)
    body = Column(String, nullable=False)
    is_read = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
