import json
import hashlib
from typing import Optional, Tuple, Callable
from sqlalchemy.orm import Session
from wps_backend.models import DBAuditLog, MigrationAnchor

def verify_tenant_audit_chain(db: Session, tenant_id: str, region_fetcher: Callable[[str], Session] | None = None) -> Tuple[bool, Optional[str]]:
    """Verify the cryptographic audit‑log chain for a tenant, following any migration anchors.

    Args:
        db: SQLAlchemy session for the current (destination) region.
        tenant_id: Tenant identifier.
        region_fetcher: Callable that returns a Session for a given region name. Required when the tenant has migration anchors.

    Returns:
        (is_valid, broken_log_id_or_anchor_id)
    """
    # Helper to verify a list of logs starting from a given previous hash.
    def _verify_chain(logs, start_hash: str) -> Tuple[bool, Optional[str], str]:
        prev = start_hash
        for log in logs:
            details_dict = json.loads(log.details) if isinstance(log.details, str) else log.details
            details_str = json.dumps(details_dict, separators=(',', ':'))
            raw = f"{prev}|||{log.action}|||{log.resource or ''}|||{details_str}|||{log.tenant_id}"
            expected = hashlib.sha256(raw.encode("utf-8")).hexdigest()
            if log.cryptographic_hash != expected:
                return False, log.id, prev
            prev = expected
        return True, None, prev

    # Load any migration anchors for this tenant, ordered by migration time.
    anchors = db.query(MigrationAnchor).filter(MigrationAnchor.tenant_id == tenant_id)\
                .order_by(MigrationAnchor.migrated_at.asc()).all()

    # No migrations: simple verification as before.
    if not anchors:
        logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == tenant_id)\
                .order_by(DBAuditLog.timestamp.asc(), DBAuditLog.id.asc()).all()
        ok, broken_id, _ = _verify_chain(logs, start_hash="0" * 64)
        return ok, broken_id

    # Verify each migration step.
    prev_hash = "0" * 64
    for anchor in anchors:
        if not region_fetcher:
            raise RuntimeError("region_fetcher is required for cross‑region verification")
        src_db = region_fetcher(anchor.from_region)
        src_logs = src_db.query(DBAuditLog).filter(DBAuditLog.tenant_id == tenant_id)\
                .order_by(DBAuditLog.timestamp.asc(), DBAuditLog.id.asc()).all()
        ok, broken_id, final_hash = _verify_chain(src_logs, start_hash=prev_hash)
        if not ok:
            return False, broken_id
        if final_hash != anchor.anchor_hash:
            return False, f"anchor_mismatch:{anchor.id}"
        prev_hash = anchor.anchor_hash

    # Verify logs in the current region starting from the last anchor hash.
    current_logs = db.query(DBAuditLog).filter(DBAuditLog.tenant_id == tenant_id)\
            .order_by(DBAuditLog.timestamp.asc(), DBAuditLog.id.asc()).all()
    ok, broken_id, _ = _verify_chain(current_logs, start_hash=prev_hash)
    return ok, broken_id

def verify_audit_chain(db: Session, region_fetcher: Callable[[str], Session] | None = None) -> Tuple[bool, Optional[str]]:
    """Verify audit chains for all tenants, handling cross‑region migrations.

    Args:
        db: Session for the current region (where this function runs).
        region_fetcher: Callable to obtain a Session for another region name. Required if any tenant has migration anchors.
    """
    tenant_ids = [row[0] for row in db.query(DBAuditLog.tenant_id).distinct().all()]
    for t_id in tenant_ids:
        is_valid, broken_id = verify_tenant_audit_chain(db, t_id, region_fetcher=region_fetcher)
        if not is_valid:
            return False, broken_id
    return True, None
