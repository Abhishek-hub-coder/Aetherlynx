from datetime import datetime
from sqlalchemy.orm import Session
from wps_backend.models import MigrationAnchor

def record_migration_anchor(db: Session, tenant_id: str, from_region: str, to_region: str, anchor_hash: str) -> None:
    """Create a MigrationAnchor entry when a tenant migrates regions.

    Args:
        db: SQLAlchemy session for the destination region (where the anchor is stored).
        tenant_id: ID of the tenant being migrated.
        from_region: Source region code (e.g., 'me-central-1').
        to_region: Destination region code (e.g., 'ap-south-1').
        anchor_hash: The cryptographic hash of the last audit log entry in the source region.
    """
    anchor = MigrationAnchor(
        tenant_id=tenant_id,
        from_region=from_region,
        to_region=to_region,
        anchor_hash=anchor_hash,
        migrated_at=datetime.utcnow(),
    )
    db.add(anchor)
    db.commit()
