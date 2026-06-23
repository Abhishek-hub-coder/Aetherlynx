import pytest
import asyncio
from datetime import datetime, timedelta
import httpx
from unittest.mock import AsyncMock, MagicMock

from wps_backend.regulatory_crawler import (
    CRAWLER_STATUS, UAE_SOURCES, fetch_regulator_html,
    crawl_regulator, MIN_CRAWL_INTERVAL_SECONDS
)

@pytest.fixture(autouse=True)
def reset_crawler_status():
    """Resets the global CRAWLER_STATUS to pending/None state before each test."""
    for key in CRAWLER_STATUS:
        CRAWLER_STATUS[key] = {
            "last_attempt_at": None,
            "last_success_at": None,
            "status": "pending",
            "error_message": None,
            "items_found": 0
        }

@pytest.mark.asyncio
async def test_fetch_regulator_html_success(monkeypatch):
    source = {
        "id": "test_src",
        "url": "https://example.com/news",
        "selectors": {}
    }
    
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.text = "<html><body>Test news page</body></html>"
    
    # We mock AsyncClient.get
    mock_get = AsyncMock(return_value=mock_resp)
    monkeypatch.setattr(httpx.AsyncClient, "get", mock_get)
    
    html = await fetch_regulator_html(source)
    assert html == "<html><body>Test news page</body></html>"
    assert mock_get.call_count == 1

@pytest.mark.asyncio
async def test_fetch_regulator_html_retry_and_success(monkeypatch):
    source = {
        "id": "test_src",
        "url": "https://example.com/news",
        "selectors": {}
    }
    
    # First response fails with a transient 503, second succeeds
    mock_resp_fail = MagicMock()
    mock_resp_fail.status_code = 503
    
    mock_resp_ok = MagicMock()
    mock_resp_ok.status_code = 200
    mock_resp_ok.text = "<html>Success!</body>"
    
    call_idx = 0
    async def side_effect(*args, **kwargs):
        nonlocal call_idx
        call_idx += 1
        if call_idx == 1:
            return mock_resp_fail
        return mock_resp_ok
        
    monkeypatch.setattr(httpx.AsyncClient, "get", AsyncMock(side_effect=side_effect))
    # Mock sleep to avoid waiting during tests
    monkeypatch.setattr(asyncio, "sleep", AsyncMock())
    
    html = await fetch_regulator_html(source)
    assert html == "<html>Success!</body>"
    assert call_idx == 2

@pytest.mark.asyncio
async def test_crawl_regulator_success(monkeypatch):
    # Use SCA as the target source
    source = [s for s in UAE_SOURCES if s["id"] == "sca_uae"][0]
    
    mock_html = """
    <div class="card-news">
        <h4><a href="/decision/1">New decision</a></h4>
        <span class="date">2026-06-17</span>
    </div>
    """
    
    monkeypatch.setattr("wps_backend.regulatory_crawler.fetch_regulator_html", AsyncMock(return_value=mock_html))
    
    docs = await crawl_regulator(source, force=True)
    
    assert len(docs) == 1
    assert docs[0].title == "New decision"
    assert docs[0].published_date == "2026-06-17"
    assert docs[0].link == "/decision/1"
    
    status = CRAWLER_STATUS["sca_uae"]
    assert status["status"] == "success"
    assert status["items_found"] == 1
    assert status["last_success_at"] is not None
    assert status["error_message"] is None

@pytest.mark.asyncio
async def test_crawl_regulator_failure_graceful(monkeypatch):
    source = [s for s in UAE_SOURCES if s["id"] == "cbuae"][0]
    
    # Mock fetch to raise a connection error
    monkeypatch.setattr(
        "wps_backend.regulatory_crawler.fetch_regulator_html",
        AsyncMock(side_effect=httpx.ConnectError("Connection timed out"))
    )
    
    # Crawler should degrade gracefully (log and return [], not crash)
    docs = await crawl_regulator(source, force=True)
    
    assert docs == []
    status = CRAWLER_STATUS["cbuae"]
    assert status["status"] == "failed"
    assert "ConnectError" in status["error_message"]
    assert status["items_found"] == 0

@pytest.mark.asyncio
async def test_crawl_regulator_interval_skip(monkeypatch):
    source = [s for s in UAE_SOURCES if s["id"] == "sca_uae"][0]
    
    # Pre-populate last success as 5 minutes ago
    now = datetime.now()
    five_min_ago = now - timedelta(minutes=5)
    CRAWLER_STATUS["sca_uae"] = {
        "last_attempt_at": five_min_ago.isoformat(),
        "last_success_at": five_min_ago.isoformat(),
        "status": "success",
        "error_message": None,
        "items_found": 2
    }
    
    mock_fetch = AsyncMock(return_value="<html></html>")
    monkeypatch.setattr("wps_backend.regulatory_crawler.fetch_regulator_html", mock_fetch)
    
    # Try calling crawl without force
    docs = await crawl_regulator(source, force=False)
    
    # Should skip
    assert docs == []
    assert mock_fetch.call_count == 0
    
    # Try calling crawl with force
    docs_forced = await crawl_regulator(source, force=True)
    assert mock_fetch.call_count == 1
