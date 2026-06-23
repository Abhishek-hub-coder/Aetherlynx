import pytest
from datetime import date
from wps_backend.regulatory_crawler import (
    is_arabic, detect_document_language, parse_arabic_html,
    translate_and_summarise_arabic, route_compliance_query,
    classify_uae_priority, get_next_uae_deadline
)

def test_arabic_detection():
    # 60% or more Arabic characters
    # "مرحبا بكم في دبي" has 15 letters. "hello" has 5 letters. Total 20 letters. 15/20 = 75% Arabic.
    text = "مرحبا بكم في دبي hello"
    assert is_arabic(text) is True

def test_cbuae_crawler():
    mock_cbuae_html = """
    <div class="views-row">
        <div class="field--name-title">
            <a href="/news/cbuae-update-2026">CBUAE updates operational guidelines</a>
        </div>
        <div class="field--name-field-date">
            <time datetime="2026-06-14">2026-06-14</time>
        </div>
        <div class="field--name-body">
            <p>Guidelines on digital systems.</p>
        </div>
    </div>
    """
    selectors = {
        "items": ".views-row",
        "title": ".field--name-title a",
        "date": ".field--name-field-date time",
        "link": ".field--name-title a[href]",
        "summary": ".field--name-body p:first-child"
    }
    docs = parse_arabic_html(mock_cbuae_html, selectors)
    assert len(docs) == 1
    assert docs[0].title == "CBUAE updates operational guidelines"
    assert docs[0].published_date == "2026-06-14"
    assert docs[0].link == "/news/cbuae-update-2026"

def test_mohre_bilingual():
    mock_mohre_html = """
    <div class="news-item">
        <h3 class="news-title">
            <a href="/news/mohre-decision">قرار وزاري بشأن التوطين</a>
        </h3>
        <div class="news-subtitle">Ministerial Decision on Emiratisation</div>
        <span class="news-date">2026-06-12</span>
    </div>
    """
    selectors = {
        "items": ".news-item",
        "title": ".news-title a",
        "date": ".news-date",
        "link": ".news-title a[href]"
    }
    docs = parse_arabic_html(mock_mohre_html, selectors)
    assert len(docs) == 1
    assert docs[0].title == "قرار وزاري بشأن التوطين"
    assert docs[0].subtitle == "Ministerial Decision on Emiratisation"

@pytest.mark.asyncio
async def test_claude_arabic_summary():
    # Includes Arabic fine keyword "غرامة" to trigger critical classification
    arabic_text = "تعلن وزارة الموارد البشرية والتوطين عن فرض غرامة قدرها 72000 درهم"
    source = {"name": "Ministry of Human Resources and Emiratisation"}
    result = await translate_and_summarise_arabic(arabic_text, source)
    assert isinstance(result, dict)
    assert "title" in result
    assert "summary" in result
    assert "obligations" in result
    assert "fine_aed" in result
    assert result["urgency"] == "CRITICAL"

def test_uae_collection_routing():
    route = route_compliance_query("What does CBUAE require?")
    assert route == "uae_regulations"

def test_fine_keyword_arabic():
    priority = classify_uae_priority("قرار بشأن غرامة التوطين")
    assert priority == "critical"

def test_calendar_next_deadline():
    current = date(2026, 6, 1)
    res = get_next_uae_deadline(current)
    assert res == "WPS deadline: June 30 (29 days)"
