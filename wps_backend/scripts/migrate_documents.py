import argparse
import sys
import os

# Ensure the repo root (parent of wps_backend/) is on sys.path
# so this script works when run as a subprocess from any working directory.
_REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

import json
from datetime import date, datetime
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

from wps_backend.database import REGIONAL_SESSIONS, GlobalSessionLocal, DBGlobalTenantMapping, DBGlobalUserMapping
from wps_backend.models import DBTrackedDocument, DBUser, DBTenant
from wps_backend.expiry_engine import VALID_DOCUMENTS_BY_REGION, validate_document_type_for_region

# Explicit legacy document type mapping table for auto-correction
LEGACY_DOCUMENT_TYPE_MAPPING = {
    "residence_visa": "visa",
    "RESIDENCE_VISA": "visa",
    "labour_card": "labor_card",
    "LABOUR_CARD": "labor_card",
    "medical_insurance": "medical_insurance",
    "MEDICAL_INSURANCE": "medical_insurance",
    "passport": "passport",
    "PASSPORT": "passport",
    "emirates_id": "emirates_id",
    "EMIRATES_ID": "emirates_id",
    "trade_license": "trade_license",
    "TRADE_LICENSE": "trade_license",
    "pan_card": "pan_card",
    "PAN_CARD": "pan_card",
    "professional_certification": "professional_certification",
    "PROFESSIONAL_CERTIFICATION": "professional_certification",
    "work_permit": "work_permit",
    "WORK_PERMIT": "work_permit",
    "driving_license": "driving_license",
    "DRIVING_LICENSE": "driving_license"
}

def get_tenant_and_region(db, employee_id: str, default_region: str, global_session_class):
    """
    Resolves the tenant ID and region for a given employee from the global registry.
    Falls back to regional database users/tenants and default_region if not found.
    """
    tenant_id = None
    region = None
    
    # Try to find the user in the regional DB
    user = db.query(DBUser).filter(DBUser.emp_id == employee_id).first()
    if user:
        tenant_id = user.tenant_id
        
        # Check global registry
        global_db = global_session_class()
        try:
            g_user = global_db.query(DBGlobalUserMapping).filter(DBGlobalUserMapping.email == user.email).first()
            if g_user:
                tenant_id = g_user.tenant_id
                region = g_user.region
            else:
                g_tenant = global_db.query(DBGlobalTenantMapping).filter(DBGlobalTenantMapping.tenant_id == user.tenant_id).first()
                if g_tenant:
                    region = g_tenant.region
        except Exception as e:
            print(f"Warning: Failed to fetch from global registry: {e}")
        finally:
            global_db.close()

    # Fallbacks
    if not tenant_id:
        first_tenant = db.query(DBTenant).first()
        if first_tenant:
            tenant_id = first_tenant.id
        else:
            tenant_id = "default-company"
            
    if not region:
        region = default_region
        
    return tenant_id, region

def process_record(db, rec_dict, default_region, global_session_class):
    errors = []
    
    doc_id = rec_dict.get("id")
    employee_id = rec_dict.get("employee_id")
    raw_document_type = rec_dict.get("document_type")
    raw_issue_date = rec_dict.get("issue_date")
    raw_expiry_date = rec_dict.get("expiry_date")
    
    # 1. Basic Mapping Validation
    if not doc_id:
        errors.append("Missing 'id'")
    if not employee_id:
        errors.append("Missing 'employee_id'")
    if not raw_document_type:
        errors.append("Missing 'document_type'")
        
    parsed_issue_date = None
    if not raw_issue_date:
        errors.append("Missing 'issue_date'")
    else:
        try:
            if isinstance(raw_issue_date, (date, datetime)):
                parsed_issue_date = raw_issue_date if isinstance(raw_issue_date, date) else raw_issue_date.date()
            else:
                parsed_issue_date = datetime.strptime(str(raw_issue_date).split()[0], "%Y-%m-%d").date()
        except Exception as e:
            errors.append(f"Invalid 'issue_date' format: '{raw_issue_date}' (Error: {e})")
            
    parsed_expiry_date = None
    if not raw_expiry_date:
        errors.append("Missing 'expiry_date'")
    else:
        try:
            if isinstance(raw_expiry_date, (date, datetime)):
                parsed_expiry_date = raw_expiry_date if isinstance(raw_expiry_date, date) else raw_expiry_date.date()
            else:
                parsed_expiry_date = datetime.strptime(str(raw_expiry_date).split()[0], "%Y-%m-%d").date()
        except Exception as e:
            errors.append(f"Invalid 'expiry_date' format: '{raw_expiry_date}' (Error: {e})")
            
    if errors:
        return {
            "status": "failed_mapping",
            "reasons": errors,
            "mapped_doc": None,
            "raw_record": rec_dict,
            "region": default_region,
            "tenant_id": "unknown"
        }
        
    # Resolve tenant and region from global registry / fallbacks
    tenant_id, region = get_tenant_and_region(db, employee_id, default_region, global_session_class)
    
    # 2. Validation & Mapping
    validation_failed_raw = False
    try:
        validate_document_type_for_region(raw_document_type, region)
        mapped_type = raw_document_type
    except Exception as e:
        validation_failed_raw = True
        
    if validation_failed_raw:
        # Check explicit legacy mappings
        if raw_document_type in LEGACY_DOCUMENT_TYPE_MAPPING:
            mapped_type = LEGACY_DOCUMENT_TYPE_MAPPING[raw_document_type]
            try:
                validate_document_type_for_region(mapped_type, region)
            except Exception as e:
                # Failed even after mapping (e.g. wrong region)
                reason = f"deprecated type {raw_document_type} — should map to {mapped_type.upper()}"
                return {
                    "status": "invalid_type",
                    "reasons": [reason],
                    "mapped_doc": None,
                    "raw_record": rec_dict,
                    "region": region,
                    "tenant_id": tenant_id
                }
        else:
            # Check case variations
            lower_raw = raw_document_type.lower() if raw_document_type else ""
            if lower_raw in LEGACY_DOCUMENT_TYPE_MAPPING:
                mapped_type = LEGACY_DOCUMENT_TYPE_MAPPING[lower_raw]
                try:
                    validate_document_type_for_region(mapped_type, region)
                except Exception as e:
                    reason = f"deprecated type {raw_document_type} — should map to {mapped_type.upper()}"
                    return {
                        "status": "invalid_type",
                        "reasons": [reason],
                        "mapped_doc": None,
                        "raw_record": rec_dict,
                        "region": region,
                        "tenant_id": tenant_id
                    }
            else:
                # Genuinely invalid or wrong region
                all_allowed_types = set()
                for r_types in VALID_DOCUMENTS_BY_REGION.values():
                    all_allowed_types.update(r_types)
                
                # Check raw or lowercase version in all allowed types
                if raw_document_type in all_allowed_types or lower_raw in all_allowed_types:
                    reason = "document type not valid for tenant's current region"
                else:
                    reason = f"Unknown or invalid document type: '{raw_document_type}'"
                
                return {
                    "status": "invalid_type",
                    "reasons": [reason],
                    "mapped_doc": None,
                    "raw_record": rec_dict,
                    "region": region,
                    "tenant_id": tenant_id
                }
        
    # Success: Create the new DBTrackedDocument object in memory
    gdrfa_last_checked = rec_dict.get("gdrfa_last_checked")
    if gdrfa_last_checked and isinstance(gdrfa_last_checked, str):
        try:
            gdrfa_last_checked = datetime.fromisoformat(gdrfa_last_checked)
        except Exception:
            gdrfa_last_checked = None
            
    def parse_optional_date(val):
        if not val:
            return None
        try:
            if isinstance(val, (date, datetime)):
                return val if isinstance(val, date) else val.date()
            return datetime.strptime(str(val).split()[0], "%Y-%m-%d").date()
        except Exception:
            return None

    status_val = rec_dict.get("status") or "valid"

    new_doc = DBTrackedDocument(
        id=doc_id,
        user_id=employee_id,
        tenant_id=tenant_id,
        region=region,
        document_type=mapped_type,
        issue_date=parsed_issue_date,
        expiry_date=parsed_expiry_date,
        reminder_days_before=int(rec_dict.get("reminder_days_before", 30)),
        status=status_val,
        document_number=rec_dict.get("document_number"),
        issuing_authority=rec_dict.get("issuing_authority"),
        issuing_emirate=rec_dict.get("issuing_emirate"),
        file_path=rec_dict.get("file_path"),
        file_mime_type=rec_dict.get("file_mime_type"),
        gdrfa_verified=bool(rec_dict.get("gdrfa_verified", False)),
        gdrfa_last_checked=gdrfa_last_checked,
        renewal_state=rec_dict.get("renewal_state", "NOT_STARTED"),
        renewal_initiated_date=parse_optional_date(rec_dict.get("renewal_initiated_date")),
        renewal_completed_date=parse_optional_date(rec_dict.get("renewal_completed_date")),
        notes=rec_dict.get("notes"),
        created_by=rec_dict.get("created_by")
    )
    
    return {
        "status": "success",
        "reasons": [],
        "mapped_doc": new_doc,
        "raw_record": rec_dict,
        "region": region,
        "tenant_id": tenant_id
    }

def run_migration():
    parser = argparse.ArgumentParser(description="Standalone employee_documents -> tracked_documents migration script.")
    parser.add_argument("--execute", action="store_true", help="Perform the actual migration copy and commit changes.")
    parser.add_argument("--dry-run", action="store_true", default=None, help="Run in dry-run mode (default).")
    parser.add_argument("--db-url", type=str, default=None, help="Migrate a specific database URL (overrides default regional DBs).")
    parser.add_argument("--global-db-url", type=str, default=None, help="Override global registry database URL.")
    parser.add_argument("--quarantine-file", type=str, default=None, help="Custom path for the quarantine report JSON file.")
    parser.add_argument("--region", type=str, default=None, help="Specific region name (for custom database URLs).")
    
    args = parser.parse_args()
    
    # dry_run defaults to True unless --execute is passed
    dry_run = True
    if args.execute:
        dry_run = False
        
    print(f"=== Document Migration Started (Mode: {'DRY RUN' if dry_run else 'EXECUTE'}) ===")
    
    # 1. Setup session makers
    global_session_class = GlobalSessionLocal
    if args.global_db_url:
        global_engine = create_engine(args.global_db_url, connect_args={"check_same_thread": False} if args.global_db_url.startswith("sqlite") else {})
        global_session_class = sessionmaker(autocommit=False, autoflush=False, bind=global_engine)
        
    if args.db_url:
        custom_engine = create_engine(args.db_url, connect_args={"check_same_thread": False} if args.db_url.startswith("sqlite") else {})
        regional_dbs = {
            args.region or "me-central-1": sessionmaker(autocommit=False, autoflush=False, bind=custom_engine)
        }
    else:
        regional_dbs = REGIONAL_SESSIONS

    quarantine_list = []
    quarantine_reasons_breakdown = {}
    summary_by_region = {}
    
    total_processed = 0
    total_migrated = 0
    total_failed_mapping = 0
    total_invalid_type = 0
    
    timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    for r_name, session_maker in regional_dbs.items():
        print(f"\nProcessing database/region: {r_name}...")
        db = session_maker()
        
        region_processed = 0
        region_migrated = 0
        region_failed_mapping = 0
        region_invalid_type = 0
        
        try:
            inspector = inspect(db.bind)
            if "employee_documents" not in inspector.get_table_names():
                print(f"  No 'employee_documents' table found in {r_name}. Skipping.")
                continue
                
            # Fetch all rows from legacy table
            records = db.execute(text("SELECT * FROM employee_documents")).fetchall()
            region_processed = len(records)
            print(f"  Found {region_processed} legacy documents to process.")
            
            valid_docs_to_migrate = []
            
            for rec in records:
                # Map row to dict
                rec_dict = dict(rec._mapping) if hasattr(rec, "_mapping") else dict(rec)
                
                result = process_record(db, rec_dict, r_name, global_session_class)
                
                doc_id = rec_dict.get("id")
                employee_id = rec_dict.get("employee_id")
                
                if result["status"] == "failed_mapping":
                    region_failed_mapping += 1
                    for r in result["reasons"]:
                        quarantine_reasons_breakdown[r] = quarantine_reasons_breakdown.get(r, 0) + 1
                    quarantine_list.append({
                        "record_id": doc_id or "unknown",
                        "employee_id": employee_id or "unknown",
                        "region": result["region"],
                        "tenant_id": result["tenant_id"],
                        "error_type": "mapping_failure",
                        "reasons": result["reasons"],
                        "raw_record": {k: str(v) if isinstance(v, (date, datetime)) else v for k, v in result["raw_record"].items()}
                    })
                elif result["status"] == "invalid_type":
                    region_invalid_type += 1
                    for r in result["reasons"]:
                        quarantine_reasons_breakdown[r] = quarantine_reasons_breakdown.get(r, 0) + 1
                    quarantine_list.append({
                        "record_id": doc_id or "unknown",
                        "employee_id": employee_id or "unknown",
                        "region": result["region"],
                        "tenant_id": result["tenant_id"],
                        "error_type": "invalid_type_failure",
                        "reasons": result["reasons"],
                        "raw_record": {k: str(v) if isinstance(v, (date, datetime)) else v for k, v in result["raw_record"].items()}
                    })
                elif result["status"] == "success":
                    region_migrated += 1
                    valid_docs_to_migrate.append(result["mapped_doc"])
                    
            print(f"  Validation stats for {r_name}:")
            print(f"    - Valid / To Migrate: {region_migrated}")
            print(f"    - Failed Mapping: {region_failed_mapping}")
            print(f"    - Invalid Doc Type for Region: {region_invalid_type}")
            
            total_processed += region_processed
            total_migrated += region_migrated
            total_failed_mapping += region_failed_mapping
            total_invalid_type += region_invalid_type
            
            summary_by_region[r_name] = {
                "processed": region_processed,
                "migrated": region_migrated,
                "failed_mapping": region_failed_mapping,
                "invalid_type": region_invalid_type
            }
            
            if not dry_run and region_processed > 0:
                print(f"  Executing database changes for region {r_name}...")
                
                # We perform changes under transaction
                if valid_docs_to_migrate:
                    db.add_all(valid_docs_to_migrate)
                    db.flush() # flush inserts to verify row counts
                    
                    # Row-count verification
                    migrated_ids = [doc.id for doc in valid_docs_to_migrate]
                    db_count = db.query(DBTrackedDocument).filter(DBTrackedDocument.id.in_(migrated_ids)).count()
                    if db_count != len(valid_docs_to_migrate):
                        raise RuntimeError(
                            f"Row count verification failed! Expected {len(valid_docs_to_migrate)} "
                            f"inserted records in tracked_documents, but found {db_count} matches."
                        )
                    print(f"    -> Row count verification passed. All {db_count} records inserted successfully.")
                else:
                    print("    -> No valid records to insert into tracked_documents.")
                
                # Rename the legacy table (never drop it)
                backup_table_name = f"employee_documents_backup_{timestamp_str}"
                db.execute(text(f"ALTER TABLE employee_documents RENAME TO {backup_table_name}"))
                print(f"    -> Renamed 'employee_documents' table to '{backup_table_name}'.")
                
                db.commit()
                print(f"  Successfully committed changes for region {r_name}.")
            else:
                db.rollback()
                if dry_run and region_processed > 0:
                    print(f"  [Dry Run] Rolled back all potential database writes for region {r_name}.")
                
        except Exception as e:
            db.rollback()
            print(f"  [ERROR] Migration failed for region {r_name}: {str(e)}")
            sys.exit(1)
        finally:
            db.close()
            
    # Write quarantine file if there are any failures or if explicitly requested
    quarantine_filename = args.quarantine_file or f"quarantine_report_{timestamp_str}.json"
    if quarantine_list:
        with open(quarantine_filename, "w") as q_file:
            json.dump(quarantine_list, q_file, indent=2)
        print(f"\n[QUARANTINE] Quarantine report written to: {quarantine_filename}")
    else:
        print("\nNo records quarantined.")
        
    print("\n==================================================")
    print("MIGRATION SUMMARY REPORT")
    print("==================================================")
    for reg, stats in summary_by_region.items():
        print(f"Region: {reg}")
        print(f"  - Total Legacy Records: {stats['processed']}")
        print(f"  - Valid & Migrated: {stats['migrated']}")
        print(f"  - Failed Mapping: {stats['failed_mapping']}")
        print(f"  - Invalid Doc Type: {stats['invalid_type']}")
        print("--------------------------------------------------")
    print("Total Consolidated Stats:")
    print(f"  - Total Processed: {total_processed}")
    print(f"  - Total Migrated: {total_migrated}")
    print(f"  - Total Failed Mapping: {total_failed_mapping}")
    print(f"  - Total Invalid Type: {total_invalid_type}")
    if quarantine_list:
        print(f"  - Quarantine Report: {quarantine_filename}")
    if quarantine_reasons_breakdown:
        print("Quarantine Reasons Breakdown:")
        for reason, count in sorted(quarantine_reasons_breakdown.items()):
            print(f"  - {count} records: {reason}")
    print("==================================================")
    
    if total_failed_mapping > 0 or total_invalid_type > 0:
        print("WARNING: Some records failed migration and were quarantined. Please review the report.")

if __name__ == "__main__":
    run_migration()
