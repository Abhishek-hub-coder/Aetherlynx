import os
from sqlalchemy import create_engine, Column, String
from sqlalchemy.orm import declarative_base, sessionmaker

# --- 1. Global Registry Database Setup ---
GLOBAL_DATABASE_URL = os.getenv("GLOBAL_DATABASE_URL", "sqlite:///./global_registry.db")
global_engine = create_engine(
    GLOBAL_DATABASE_URL, 
    connect_args={"check_same_thread": False} if GLOBAL_DATABASE_URL.startswith("sqlite") else {}
)
GlobalSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=global_engine)
GlobalBase = declarative_base()

class DBGlobalUserMapping(GlobalBase):
    __tablename__ = "global_user_mappings"
    email = Column(String, primary_key=True)
    tenant_id = Column(String, nullable=False)
    region = Column(String, nullable=False)

class DBGlobalTenantMapping(GlobalBase):
    __tablename__ = "global_tenant_mappings"
    api_key = Column(String, primary_key=True)
    tenant_id = Column(String, nullable=False)
    region = Column(String, nullable=False)

# Auto-create global registry tables on load
GlobalBase.metadata.create_all(bind=global_engine)

def get_global_registry_db():
    db = GlobalSessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- 2. Regional Database Setup ---
REGIONAL_DB_URLS = {
    "me-central-1": os.getenv("WPS_DATABASE_URL_ME", os.getenv("WPS_DATABASE_URL", "sqlite:///./wps_compliance.db")),
    "ap-south-1": os.getenv("WPS_DATABASE_URL_AP", "sqlite:///./wps_compliance_ap.db"),
    "eu-west-1": os.getenv("WPS_DATABASE_URL_EU", "sqlite:///./wps_compliance_eu.db")
}

REGIONAL_ENGINES = {
    region: create_engine(
        url,
        connect_args={"check_same_thread": False} if url.startswith("sqlite") else {}
    )
    for region, url in REGIONAL_DB_URLS.items()
}

REGIONAL_SESSIONS = {
    region: sessionmaker(autocommit=False, autoflush=False, bind=engine)
    for region, engine in REGIONAL_ENGINES.items()
}

# Default session maker points to the default region (me-central-1 / UAE) for backwards compatibility
engine = REGIONAL_ENGINES["me-central-1"]
SessionLocal = REGIONAL_SESSIONS["me-central-1"]
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
