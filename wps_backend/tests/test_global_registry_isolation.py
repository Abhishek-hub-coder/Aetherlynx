import pytest
from wps_backend.database import GlobalSessionLocal, DBGlobalTenantMapping, DBGlobalUserMapping

def test_write_to_registry():
    """
    Step 1: Write a dummy mapping record to the global registry database
    and verify it is successfully persisted.
    """
    global_db = GlobalSessionLocal()
    try:
        mapping = DBGlobalTenantMapping(
            api_key="test-api-key-xyz",
            tenant_id="tenant-xyz",
            region="eu-west-1"
        )
        global_db.add(mapping)
        global_db.commit()
        
        # Verify it exists in this test's context
        db_record = global_db.query(DBGlobalTenantMapping).filter(
            DBGlobalTenantMapping.api_key == "test-api-key-xyz"
        ).first()
        assert db_record is not None
        assert db_record.tenant_id == "tenant-xyz"
    finally:
        global_db.close()

def test_assert_registry_empty():
    """
    Step 2: Assert that the registry is completely empty.
    Because the function-scoped teardown/setup fixture runs between tests,
    the record committed in test_write_to_registry MUST be cleared automatically.
    """
    global_db = GlobalSessionLocal()
    try:
        tenants = global_db.query(DBGlobalTenantMapping).all()
        users = global_db.query(DBGlobalUserMapping).all()
        
        # Both must be completely empty
        assert len(tenants) == 0, "Tenant mappings table was not cleaned up between tests!"
        assert len(users) == 0, "User mappings table was not cleaned up between tests!"
    finally:
        global_db.close()
