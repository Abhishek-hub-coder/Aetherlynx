import pytest
from wps_backend.database import (
    GlobalBase, global_engine, Base, REGIONAL_ENGINES, GlobalSessionLocal,
    DBGlobalUserMapping, DBGlobalTenantMapping
)

@pytest.fixture(scope="session", autouse=True)
def init_test_database_schemas():
    """
    Ensures that the global registry schema and all regional database schemas
    exist on disk before running the test suite.
    """
    GlobalBase.metadata.create_all(bind=global_engine)
    for r_engine in REGIONAL_ENGINES.values():
        Base.metadata.create_all(bind=r_engine)

@pytest.fixture(scope="function", autouse=True)
def clean_global_registry():
    """
    Automatically clears the global user and tenant mapping tables in the global registry DB
    before and after each test function runs to ensure absolute test isolation.
    """
    global_db = GlobalSessionLocal()
    try:
        global_db.query(DBGlobalUserMapping).delete()
        global_db.query(DBGlobalTenantMapping).delete()
        global_db.commit()
    finally:
        global_db.close()
        
    yield
    
    global_db = GlobalSessionLocal()
    try:
        global_db.query(DBGlobalUserMapping).delete()
        global_db.query(DBGlobalTenantMapping).delete()
        global_db.commit()
    finally:
        global_db.close()


@pytest.fixture(scope="function", autouse=True)
def mock_anthropic_client(request):
    """
    Automatically mocks the AsyncAnthropic client for all tests, simulating
    the LLM response based on prompt keywords (e.g. fine/penalty).
    Can be skipped in tests that explicitly test missing API key errors.
    """
    if "disable_mock_anthropic" in request.keywords:
        yield
        return

    import json
    from unittest.mock import AsyncMock, MagicMock, patch

    async def mock_create(*args, **kwargs):
        prompt = kwargs.get("messages", [{}])[0].get("content", "")
        # Check if the prompt has fine keywords or asks for specific test behaviors
        has_fine = any(word in prompt for word in ["غرامة", "penalty", "fine", "violation"])
        
        # Check if we should simulate JSON parsing failure
        if "SIMULATE_JSON_FAILURE" in prompt:
            mock_message_inst = MagicMock()
            mock_content = MagicMock()
            mock_content.text = "invalid json text"
            mock_message_inst.content = [mock_content]
            return mock_message_inst

        # Check if we should simulate invalid date/fine
        simulated_fine = 72000.00 if has_fine else 0.00
        simulated_date = "2026-06-30"
        simulated_urgency = "CRITICAL" if has_fine else "MEDIUM"

        if "SIMULATE_INVALID_FINE_UNDER" in prompt:
            simulated_fine = -50.0
        elif "SIMULATE_INVALID_FINE_OVER" in prompt:
            simulated_fine = 15000000.0
        elif "SIMULATE_INVALID_DATE_FORMAT" in prompt:
            simulated_date = "30-06-2026"
        elif "SIMULATE_INVALID_DATE_YEAR" in prompt:
            simulated_date = "1999-06-30"
        elif "SIMULATE_INVALID_URGENCY" in prompt:
            simulated_urgency = "IMMEDIATE"

        result = {
            "title": "Ministry Decree on Penalties and Fines" if has_fine else "CBUAE Liquidity and WPS Updates Circular",
            "summary": "This circular updates rules regarding WPS transfers and bank operational resilience standards.",
            "obligations": ["Verify WPS balances", "Maintain 10% liquidity margins"],
            "effective_date": simulated_date,
            "fine_aed": simulated_fine,
            "affected_companies": "Banks and all private companies with 50+ employees",
            "urgency": simulated_urgency
        }
        
        mock_message_inst = MagicMock()
        mock_content = MagicMock()
        mock_content.text = json.dumps(result)
        mock_message_inst.content = [mock_content]
        return mock_message_inst

    # Set mock environment variable so key presence check passes
    with patch.dict("os.environ", {"ANTHROPIC_API_KEY": "mock-api-key-value"}):
        with patch("anthropic.AsyncAnthropic") as mock_class:
            mock_client = MagicMock()
            mock_class.return_value = mock_client
            
            mock_messages = AsyncMock()
            mock_client.messages = mock_messages
            mock_messages.create = mock_create
            
            yield mock_class

