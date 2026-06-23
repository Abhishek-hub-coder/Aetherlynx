import os
import pytest
from unittest.mock import patch
from wps_backend.regulatory_crawler import (
    translate_and_summarise_arabic, call_antigravity_claude, normalize_document, RawDocument
)
from wps_backend.main import process_and_index_document, uae_regulations_collection
from wps_backend.models import DBPendingRegulatoryReview
from wps_backend.database import SessionLocal

@pytest.mark.disable_mock_anthropic
@pytest.mark.asyncio
async def test_missing_api_key_error():
    # Remove ANTHROPIC_API_KEY from environment to test key verification
    with patch.dict(os.environ, {}, clear=True):
        with pytest.raises(ValueError) as excinfo:
            await call_antigravity_claude("Test prompt")
        assert "ANTHROPIC_API_KEY environment variable is not set" in str(excinfo.value)

@pytest.mark.asyncio
async def test_successful_arabic_translation_indexing():
    # Clear the regulations store
    uae_regulations_collection.store = []
    
    raw_doc = RawDocument(
        title="قرار وزاري جديد",
        published_date="2026-06-15",
        link="/news/mohre-new-decision",
        summary="summary info",
        language="ar",
        full_text="تعلن وزارة الموارد البشرية والتوطين عن فرض غرامة قدرها 72000 درهم",
        is_arabic=True
    )
    source = {
        "id": "mohre",
        "code": "MOHRE",
        "name": "Ministry of Human Resources and Emiratisation",
        "jurisdiction": "uae",
        "categories": ["Emiratization"]
    }
    
    result = await process_and_index_document(raw_doc, source)
    assert result is not None
    assert result["title"] == "Ministry Decree on Penalties and Fines"
    assert result["priority"] == "critical"
    assert result["reviewed"] is False
    assert result["reviewed_by"] is None
    assert result["reviewed_at"] is None
    
    # Confirm it exists in the vector collection store
    assert len(uae_regulations_collection.store) == 1
    stored_item = uae_regulations_collection.store[0]
    assert stored_item["id"] == result["id"]
    assert stored_item["metadata"]["reviewed"] is False

@pytest.mark.asyncio
async def test_json_parsing_failure_quarantine():
    # Clear collection
    uae_regulations_collection.store = []
    
    raw_doc = RawDocument(
        title="قرار وزاري",
        published_date="2026-06-15",
        link="/news/mohre-error",
        summary="error info",
        language="ar",
        full_text="SIMULATE_JSON_FAILURE text",
        is_arabic=True
    )
    source = {
        "id": "mohre",
        "code": "MOHRE",
        "name": "Ministry of Human Resources and Emiratisation",
        "jurisdiction": "uae",
        "categories": ["Emiratization"]
    }
    
    # Clear SQL table first
    db = SessionLocal()
    db.query(DBPendingRegulatoryReview).delete()
    db.commit()
    
    # Process document
    result = await process_and_index_document(raw_doc, source)
    assert result is None # Vector index should be blocked
    assert len(uae_regulations_collection.store) == 0
    
    # Check SQL Database
    quarantine_records = db.query(DBPendingRegulatoryReview).all()
    assert len(quarantine_records) == 1
    assert quarantine_records[0].source_regulator == "MOHRE"
    assert quarantine_records[0].raw_text == "SIMULATE_JSON_FAILURE text"
    assert "json" in quarantine_records[0].error_message.lower() or "expecting value" in quarantine_records[0].error_message.lower()
    db.close()

@pytest.mark.asyncio
async def test_sanity_check_failures_quarantine():
    # Clear collection
    uae_regulations_collection.store = []
    
    source = {
        "id": "mohre",
        "code": "MOHRE",
        "name": "Ministry of Human Resources and Emiratisation",
        "jurisdiction": "uae",
        "categories": ["Emiratization"]
    }
    
    cases = [
        ("SIMULATE_INVALID_FINE_UNDER text", "fine_aed must be between 0 and 10,000,000 AED"),
        ("SIMULATE_INVALID_FINE_OVER text", "fine_aed must be between 0 and 10,000,000 AED"),
        ("SIMULATE_INVALID_DATE_FORMAT text", "effective_date must be in YYYY-MM-DD format"),
        ("SIMULATE_INVALID_DATE_YEAR text", "effective_date must be between years 2000 and 2100"),
        ("SIMULATE_INVALID_URGENCY text", "urgency must be one of CRITICAL, HIGH, MEDIUM, LOW")
    ]
    
    db = SessionLocal()
    
    for prompt_flag, expected_err in cases:
        db.query(DBPendingRegulatoryReview).delete()
        db.commit()
        
        raw_doc = RawDocument(
            title="قرار",
            published_date="2026-06-15",
            link="/news/case",
            summary="case info",
            language="ar",
            full_text=prompt_flag,
            is_arabic=True
        )
        
        result = await process_and_index_document(raw_doc, source)
        assert result is None # Blocked
        assert len(uae_regulations_collection.store) == 0
        
        quarantine_records = db.query(DBPendingRegulatoryReview).all()
        assert len(quarantine_records) == 1
        assert quarantine_records[0].raw_text == prompt_flag
        assert expected_err in quarantine_records[0].error_message
        
    db.close()

@pytest.mark.asyncio
async def test_arabic_excerpts_scenarios():
    # Test 3-5 real-world like Arabic excerpts
    excerpts = [
        "تعلن وزارة الموارد البشرية والتوطين عن غرامة مالية للتوطين قدرها 72000 درهم لكل مواطن لم يتم توظيفه",
        "هيئة الصحة بدبي تصدر تعميماً بشأن الضمان الصحي الإلزامي لجميع الموظفين وعقوبات على الشركات المخالفة بقيمة 10000 درهم",
        "مصرف الإمارات العربية المتحدة المركزي يصدر إرشادات جديدة لنظام حماية الأجور لعام 2026 لضمان تحويل الرواتب في الوقت المحدد",
        "سلطة دبي للخدمات المالية تصدر تعديلات على قواعد الأصول الافتراضية والرموز الرقمية المنظمة في مركز دبي المالي العالمي"
    ]
    
    source = {
        "id": "general",
        "code": "MOHRE",
        "name": "Ministry of Human Resources and Emiratisation",
        "jurisdiction": "uae",
        "categories": ["Emiratization"]
    }
    
    for excerpt in excerpts:
        raw_doc = RawDocument(
            title="إشعار تنظيمي",
            published_date="2026-06-15",
            link="/news/excerpt",
            summary="excerpt info",
            language="ar",
            full_text=excerpt,
            is_arabic=True
        )
        
        result = await process_and_index_document(raw_doc, source)
        assert result is not None
        assert result["reviewed"] is False
