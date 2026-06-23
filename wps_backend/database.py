import os
from sqlalchemy import create_engine, Column, String
from sqlalchemy.orm import declarative_base, sessionmaker

DB_ENCRYPTION_KEY = os.getenv("DB_ENCRYPTION_KEY", "")


def _make_sqlcipher_creator(db_path: str):
    """
    Return a SQLAlchemy *creator* callable that opens a SQLCipher connection
    for the given db_path. Falls back to plain sqlite3 if no key is set
    (useful for dev / CI without the key).
    """
    def creator():
        if DB_ENCRYPTION_KEY:
            try:
                import sqlcipher3
                conn = sqlcipher3.connect(db_path, check_same_thread=False)
                conn.execute(f"PRAGMA key = '{DB_ENCRYPTION_KEY}';")
                conn.execute("PRAGMA journal_mode=WAL;")
                return conn
            except ImportError:
                pass  # fallback below
        import sqlite3
        conn = sqlite3.connect(db_path, check_same_thread=False)
        conn.execute("PRAGMA journal_mode=WAL;")
        return conn

    return creator


def _make_engine(db_url: str, db_path: str):
    """
    Build a SQLAlchemy engine for a SQLite/SQLCipher database.

    When DB_ENCRYPTION_KEY is set it uses the creator function so every
    connection automatically runs PRAGMA key. Otherwise it falls back to the
    plain SQLAlchemy URL (useful for local dev / CI without the secret).
    """
    if DB_ENCRYPTION_KEY:
        return create_engine(
            "sqlite+pysqlite:///",        # dialect only; actual file via creator
            creator=_make_sqlcipher_creator(db_path),
            connect_args={"check_same_thread": False},
        )
    return create_engine(
        db_url,
        connect_args={"check_same_thread": False},
    )


# ---------------------------------------------------------------------------
# 1. Global Registry Database
# ---------------------------------------------------------------------------
GLOBAL_DB_PATH = os.path.abspath(
    os.getenv("GLOBAL_DB_PATH", "./global_registry.db")
)
GLOBAL_DATABASE_URL = os.getenv(
    "GLOBAL_DATABASE_URL", f"sqlite:///{GLOBAL_DB_PATH}"
)

global_engine = _make_engine(GLOBAL_DATABASE_URL, GLOBAL_DB_PATH)
GlobalSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=global_engine
)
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


# ---------------------------------------------------------------------------
# 2. Regional Databases
# ---------------------------------------------------------------------------
_REGIONAL_DB_PATHS = {
    "me-central-1": os.path.abspath(
        os.getenv("WPS_DB_PATH_ME", "./wps_compliance.db")
    ),
    "ap-south-1": os.path.abspath(
        os.getenv("WPS_DB_PATH_AP", "./wps_compliance_ap.db")
    ),
    "eu-west-1": os.path.abspath(
        os.getenv("WPS_DB_PATH_EU", "./wps_compliance_eu.db")
    ),
}

_REGIONAL_DB_URLS = {
    "me-central-1": os.getenv(
        "WPS_DATABASE_URL_ME",
        os.getenv("WPS_DATABASE_URL", f"sqlite:///{_REGIONAL_DB_PATHS['me-central-1']}"),
    ),
    "ap-south-1": os.getenv(
        "WPS_DATABASE_URL_AP", f"sqlite:///{_REGIONAL_DB_PATHS['ap-south-1']}"
    ),
    "eu-west-1": os.getenv(
        "WPS_DATABASE_URL_EU", f"sqlite:///{_REGIONAL_DB_PATHS['eu-west-1']}"
    ),
}

REGIONAL_ENGINES = {
    region: _make_engine(url, _REGIONAL_DB_PATHS[region])
    for region, url in _REGIONAL_DB_URLS.items()
}

REGIONAL_SESSIONS = {
    region: sessionmaker(autocommit=False, autoflush=False, bind=eng)
    for region, eng in REGIONAL_ENGINES.items()
}

# Default: UAE (me-central-1) — kept for backward compatibility
engine = REGIONAL_ENGINES["me-central-1"]
SessionLocal = REGIONAL_SESSIONS["me-central-1"]
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
