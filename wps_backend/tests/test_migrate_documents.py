import os
import json
import subprocess
import pytest
from datetime import date
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.orm import sessionmaker

from wps_backend.database import Base, GlobalBase, DBGlobalTenantMapping, DBGlobalUserMapping
from wps_backend.models import DBTrackedDocument, DBUser, DBTenant, DBRole

@pytest.fixture
def temp_dbs(tmp_path):
    """
    Creates temporary sqlite databases for testing the migration:
    - one regional database
    - one global registry database
    """
    db_file = tmp_path / "test_wps_compliance.db"
    global_db_file = tmp_path / "test_global_registry.db"
    
    db_url = f"sqlite:///{db_file}"
    global_db_url = f"sqlite:///{global_db_file}"
    
    engine = create_engine(db_url)
    global_engine = create_engine(global_db_url)
    
    # Initialize schemas
    Base.metadata.create_all(bind=engine)
    GlobalBase.metadata.create_all(bind=global_engine)
    
    # 1. Create legacy table `employee_documents` manually
    with engine.connect() as conn:
        conn.execute(text("""
            CREATE TABLE employee_documents (
                id VARCHAR PRIMARY KEY,
                employee_id VARCHAR,
                document_type VARCHAR,
                document_number VARCHAR,
                issue_date VARCHAR,
                expiry_date VARCHAR,
                issuing_authority VARCHAR,
                issuing_emirate VARCHAR,
                status VARCHAR,
                file_path VARCHAR,
                file_mime_type VARCHAR,
                gdrfa_verified BOOLEAN,
                gdrfa_last_checked VARCHAR,
                renewal_state VARCHAR,
                renewal_initiated_date VARCHAR,
                renewal_completed_date VARCHAR,
                notes VARCHAR,
                created_by VARCHAR
            )
        """))
        conn.commit()
        
    return {
        "db_url": db_url,
        "global_db_url": global_db_url,
        "engine": engine,
        "global_engine": global_engine
    }

def test_migration_standalone_script(temp_dbs, tmp_path):
    engine = temp_dbs["engine"]
    global_engine = temp_dbs["global_engine"]
    db_url = temp_dbs["db_url"]
    global_db_url = temp_dbs["global_db_url"]
    
    # Seed Global Registry
    GlobalSession = sessionmaker(bind=global_engine)
    g_session = GlobalSession()
    
    # Add tenant/user mappings
    t_uae = DBGlobalTenantMapping(api_key="uae-api-key", tenant_id="tenant-uae", region="me-central-1")
    t_india = DBGlobalTenantMapping(api_key="india-api-key", tenant_id="tenant-india", region="ap-south-1")
    g_session.add_all([t_uae, t_india])
    
    u_uae = DBGlobalUserMapping(email="user1@uae.com", tenant_id="tenant-uae", region="me-central-1")
    u_india = DBGlobalUserMapping(email="user1@india.com", tenant_id="tenant-india", region="ap-south-1")
    g_session.add_all([u_uae, u_india])
    g_session.commit()
    g_session.close()
    
    # Seed Regional Database
    Session = sessionmaker(bind=engine)
    session = Session()
    
    # Create tenants & roles & users
    role = DBRole(id="role-id", name="Admin", permissions="[]")
    session.add(role)
    session.commit()
    
    tenant_u = DBTenant(id="tenant-uae", name="UAE Corp", api_key="uae-api-key")
    tenant_i = DBTenant(id="tenant-india", name="India Corp", api_key="india-api-key")
    session.add_all([tenant_u, tenant_i])
    session.commit()
    
    user_u = DBUser(
        id="user-uae-1", emp_id="emp-uae-1", name="Ahmed", email="user1@uae.com",
        department="HR", role_id="role-id", password_hash="hash", tenant_id="tenant-uae"
    )
    user_i = DBUser(
        id="user-india-1", emp_id="emp-india-1", name="Raj", email="user1@india.com",
        department="HR", role_id="role-id", password_hash="hash", tenant_id="tenant-india"
    )
    session.add_all([user_u, user_i])
    session.commit()
    session.close()
    
    # Seed Legacy employee_documents
    with engine.connect() as conn:
        # 1. Valid UAE Document (known legacy rename) -> should map to 'visa'
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-uae-valid', 'emp-uae-1', 'residence_visa', 'V123', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 2. Valid India Document (valid as-is) -> should map to 'passport'
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-india-valid', 'emp-india-1', 'passport', 'P123', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 3. Invalid UAE Type (pan_card is India-only) -> should be quarantined
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-uae-invalid-type', 'emp-uae-1', 'pan_card', 'PAN123', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 4. Invalid India Type (labor_card is UAE-only) -> should be quarantined
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-india-invalid-type', 'emp-india-1', 'labor_card', 'L123', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 5. Failed Mapping: Missing dates -> should be quarantined
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-missing-dates', 'emp-uae-1', 'emirates_id', 'E123', NULL, '2027-01-01', 'valid')
        """))
        # 6. Failed Mapping: Invalid Date Format -> should be quarantined
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-invalid-date-format', 'emp-uae-1', 'emirates_id', 'E456', '2025/01/01', '2027-01-01', 'valid')
        """))
        # 7. Valid UAE Document (known legacy rename uppercase) -> should map to 'labor_card'
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-uae-uppercase-rename', 'emp-uae-1', 'LABOUR_CARD', 'L789', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 8. Genuinely Invalid Document (does not exist in any region allowed set) -> should be quarantined
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-genuinely-invalid', 'emp-uae-1', 'some_weird_unknown_type', 'UNK123', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 9. Valid India Document (case correction) -> should map to 'driving_license'
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-india-uppercase-as-is', 'emp-india-1', 'DRIVING_LICENSE', 'DL123', '2025-01-01', '2027-01-01', 'valid')
        """))
        # 10. Invalid UAE mapped type for India employee -> should map to 'labor_card' which is invalid for India region -> should be quarantined
        conn.execute(text("""
            INSERT INTO employee_documents (id, employee_id, document_type, document_number, issue_date, expiry_date, status)
            VALUES ('doc-uae-wrong-region-rename', 'emp-india-1', 'LABOUR_CARD', 'L1010', '2025-01-01', '2027-01-01', 'valid')
        """))
        conn.commit()
        
    # --- PHASE 1: DRY RUN MODE ---
    quarantine_file_path = tmp_path / "quarantine_report_dryrun.json"
    
    cmd_dry = [
        "python", "wps_backend/scripts/migrate_documents.py",
        "--db-url", db_url,
        "--global-db-url", global_db_url,
        "--quarantine-file", str(quarantine_file_path),
        "--region", "me-central-1"
    ]
    
    # Run the script via subprocess
    result_dry = subprocess.run(cmd_dry, capture_output=True, text=True)
    assert result_dry.returncode == 0
    
    # Verify outputs
    print(result_dry.stdout)
    assert "Total Processed: 10" in result_dry.stdout
    assert "Total Migrated: 4" in result_dry.stdout
    assert "Total Failed Mapping: 2" in result_dry.stdout
    assert "Total Invalid Type: 4" in result_dry.stdout
    
    # Check human-readable quarantine reason breakdown in console summary
    assert "Quarantine Reasons Breakdown:" in result_dry.stdout
    assert "deprecated type LABOUR_CARD — should map to LABOR_CARD" in result_dry.stdout
    assert "document type not valid for tenant's current region" in result_dry.stdout
    assert "Unknown or invalid document type: 'some_weird_unknown_type'" in result_dry.stdout
    
    # Verify database was NOT changed
    Session = sessionmaker(bind=engine)
    session = Session()
    # tracked_documents should be empty
    assert session.query(DBTrackedDocument).count() == 0
    # employee_documents table should still exist and have 10 rows
    inspector = inspect(engine)
    assert "employee_documents" in inspector.get_table_names()
    legacy_count = session.execute(text("SELECT COUNT(*) FROM employee_documents")).scalar()
    assert legacy_count == 10
    session.close()
    
    # Verify Quarantine Report exists and is populated
    assert os.path.exists(quarantine_file_path)
    with open(quarantine_file_path) as f:
        quarantine_data = json.load(f)
        
    assert len(quarantine_data) == 6
    
    # Check that reasons are captured correctly
    failed_mapping_ids = {item["record_id"] for item in quarantine_data if item["error_type"] == "mapping_failure"}
    invalid_type_ids = {item["record_id"] for item in quarantine_data if item["error_type"] == "invalid_type_failure"}
    
    assert failed_mapping_ids == {"doc-missing-dates", "doc-invalid-date-format"}
    assert invalid_type_ids == {"doc-uae-invalid-type", "doc-india-invalid-type", "doc-genuinely-invalid", "doc-uae-wrong-region-rename"}
    
    
    # --- PHASE 2: EXECUTE MODE ---
    quarantine_file_execute_path = tmp_path / "quarantine_report_execute.json"
    
    cmd_exec = [
        "python", "wps_backend/scripts/migrate_documents.py",
        "--db-url", db_url,
        "--global-db-url", global_db_url,
        "--quarantine-file", str(quarantine_file_execute_path),
        "--region", "me-central-1",
        "--execute"
    ]
    
    result_exec = subprocess.run(cmd_exec, capture_output=True, text=True)
    assert result_exec.returncode == 0
    print(result_exec.stdout)
    
    # Verify db state after execute
    session = Session()
    # 4 documents should be migrated successfully
    docs = session.query(DBTrackedDocument).all()
    assert len(docs) == 4
    
    doc_ids = {d.id for d in docs}
    assert doc_ids == {"doc-uae-valid", "doc-india-valid", "doc-uae-uppercase-rename", "doc-india-uppercase-as-is"}
    
    # Check mapped document types
    doc_uae = session.query(DBTrackedDocument).filter(DBTrackedDocument.id == "doc-uae-valid").one()
    assert doc_uae.document_type == "visa" # residence_visa -> visa
    assert doc_uae.tenant_id == "tenant-uae"
    assert doc_uae.region == "me-central-1"
    
    doc_india = session.query(DBTrackedDocument).filter(DBTrackedDocument.id == "doc-india-valid").one()
    assert doc_india.document_type == "passport"
    assert doc_india.tenant_id == "tenant-india"
    assert doc_india.region == "ap-south-1"
    
    doc_uae_lbl = session.query(DBTrackedDocument).filter(DBTrackedDocument.id == "doc-uae-uppercase-rename").one()
    assert doc_uae_lbl.document_type == "labor_card" # LABOUR_CARD -> labor_card
    
    doc_india_dl = session.query(DBTrackedDocument).filter(DBTrackedDocument.id == "doc-india-uppercase-as-is").one()
    assert doc_india_dl.document_type == "driving_license" # DRIVING_LICENSE -> driving_license
    
    # Verify original table was renamed, not dropped
    inspector = inspect(engine)
    table_names = inspector.get_table_names()
    assert "employee_documents" not in table_names
    
    backup_tables = [t for t in table_names if t.startswith("employee_documents_backup_")]
    assert len(backup_tables) == 1
    
    # Verify backup table count is exactly 10
    backup_count = session.execute(text(f"SELECT COUNT(*) FROM {backup_tables[0]}")).scalar()
    assert backup_count == 10
    
    session.close()
    
    # Verify quarantine report is also created in execute mode
    assert os.path.exists(quarantine_file_execute_path)
    with open(quarantine_file_execute_path) as f:
        quarantine_data_exec = json.load(f)
    assert len(quarantine_data_exec) == 6

