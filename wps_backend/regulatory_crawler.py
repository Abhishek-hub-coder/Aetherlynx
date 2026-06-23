import re
import json
import logging
import os
import asyncio
import httpx
from typing import Dict, Any, List, Optional
from datetime import date, datetime
from bs4 import BeautifulSoup
from pydantic import BaseModel, Field, field_validator

logger = logging.getLogger("regulatory_crawler")

# --- Part 1: Sources Registry ---
UAE_SOURCES = [
  {
    "id": "cbuae",
    "name": "Central Bank of UAE",
    "name_ar": "مصرف الإمارات العربية المتحدة المركزي",
    "code": "CBUAE",
    "jurisdiction": "uae",
    "jurisdiction_ar": "الإمارات العربية المتحدة",
    "flag": "🇦🇪",
    "url": "https://www.centralbank.ae/en/latest-news",
    "url_ar": "https://www.centralbank.ae/ar/latest-news",
    "type": "html",
    "language": "bilingual",
    "selectors": {
      "items": ".views-row",
      "title": ".field--name-title a",
      "date": ".field--name-field-date time",
      "link": ".field--name-title a[href]",
      "summary": ".field--name-body p:first-child"
    },
    "priority": "critical",
    "update_frequency": "weekly",
    "categories": ["banking", "payments", "AML", "open_banking", "operational_resilience"]
  },
  {
    "id": "dfsa",
    "name": "Dubai Financial Services Authority",
    "name_ar": "هيئة دبي للخدمات المالية",
    "code": "DFSA",
    "jurisdiction": "uae_difc",
    "flag": "🇦🇪",
    "url": "https://www.dfsa.ae/news-and-alerts",
    "type": "html",
    "language": "english",
    "selectors": {
      "items": ".views-row, .news-item",
      "title": "h3 a, h2 a",
      "date": ".date-display-single, time",
      "link": "h3 a[href], h2 a[href]"
    },
    "priority": "critical",
    "categories": ["DIFC_finance", "securities", "funds", "crypto_assets", "AML"]
  },
  {
    "id": "adgm",
    "name": "Abu Dhabi Global Market",
    "name_ar": "سوق أبوظبي العالمي",
    "code": "ADGM",
    "jurisdiction": "uae_adgm",
    "flag": "🇦🇪",
    "url": "https://www.adgm.com/media/announcements",
    "type": "html",
    "language": "english",
    "selectors": {
      "items": ".announcement-item, .media-item",
      "title": "h3, h4",
      "date": ".date, time[datetime]",
      "link": "a[href]"
    },
    "priority": "high",
    "categories": ["ADGM_finance", "funds", "insurance", "AML"]
  },
  {
    "id": "mohre",
    "name": "Ministry of Human Resources and Emiratisation",
    "name_ar": "وزارة الموارد البشرية والتوطين",
    "code": "MOHRE",
    "jurisdiction": "uae",
    "flag": "🇦🇪",
    "url": "https://www.mohre.gov.ae/en/news.aspx",
    "url_ar": "https://www.mohre.gov.ae/ar/news.aspx",
    "type": "html",
    "language": "bilingual",
    "selectors": {
      "items": ".news-list li, .news-item",
      "title": ".news-title a, h3 a",
      "date": ".news-date, .date",
      "link": ".news-title a[href], h3 a[href]"
    },
    "priority": "critical",
    "categories": ["WPS", "Emiratization", "labour_law", "visa", "worker_rights"]
  },
  {
    "id": "vara",
    "name": "Virtual Assets Regulatory Authority Dubai",
    "name_ar": "هيئة تنظيم الأصول الافتراضية",
    "code": "VARA",
    "jurisdiction": "uae_dubai",
    "flag": "🇦🇪",
    "url": "https://www.vara.ae/en/all-resources/",
    "type": "html",
    "language": "english",
    "selectors": {
      "items": ".resource-item, .post",
      "title": "h3, h2",
      "date": ".date, time",
      "link": "a[href]"
    },
    "priority": "high",
    "categories": ["crypto", "virtual_assets", "digital_tokens", "NFT", "DeFi"]
  },
  {
    "id": "sca_uae",
    "name": "Securities and Commodities Authority UAE",
    "name_ar": "هيئة الأوراق المالية والسلع",
    "code": "SCA",
    "jurisdiction": "uae",
    "flag": "🇦🇪",
    "url": "https://www.sca.gov.ae/en/open-data/sca-decisions.aspx",
    "type": "html",
    "language": "bilingual",
    "selectors": {
      "items": ".card-news, .sca-item, .decision-item",
      "title": "h4, .card-content a, h3, .title a",
      "date": ".date, span, [class*='date']",
      "link": "a[href]"
    },
    "priority": "high",
    "categories": ["securities", "capital_markets", "funds", "investment"]
  },
  {
    "id": "dha",
    "name": "Dubai Health Authority",
    "name_ar": "هيئة الصحة بدبي",
    "code": "DHA",
    "jurisdiction": "uae_dubai",
    "flag": "🇦🇪",
    "url": "https://www.dha.gov.ae/en/HSSRegulatoryAffairs/Pages/Circulars.aspx",
    "type": "html",
    "language": "bilingual",
    "selectors": {
      "items": ".ms-rtestate-field li, .circular-item",
      "title": "a",
      "date": ".date, span",
      "link": "a[href]"
    },
    "priority": "medium",
    "categories": ["health_insurance", "medical_compliance", "DHA_licence"]
  },
  {
    "id": "uae_pdpl",
    "name": "UAE Data Office (Federal PDPL)",
    "name_ar": "مكتب الإمارات للبيانات",
    "code": "UAE_DATA",
    "jurisdiction": "uae",
    "flag": "🇦🇪",
    "url": "https://tdra.gov.ae/en/topics/cybersecurity-and-data/data-protection",
    "type": "html",
    "language": "bilingual",
    "selectors": {
      "items": ".article-item, .news-row",
      "title": "h3 a, h2 a",
      "date": ".date",
      "link": "a[href]"
    },
    "priority": "critical",
    "categories": ["data_privacy", "PDPL", "data_localisation", "consent"]
  }
]

# --- Part 2: RawDocument and Arabic Content Parser ---
class RawDocument:
    def __init__(self, title: str, published_date: str, link: str, summary: str, language: str, full_text: str = "", is_arabic: bool = False, subtitle: str = ""):
        self.title = title
        self.published_date = published_date
        self.link = link
        self.summary = summary
        self.language = language
        self.full_text = full_text
        self.is_arabic = is_arabic
        self.subtitle = subtitle

    def to_dict(self) -> Dict[str, Any]:
        return {
            "title": self.title,
            "published_date": self.published_date,
            "link": self.link,
            "summary": self.summary,
            "language": self.language,
            "full_text": self.full_text,
            "is_arabic": self.is_arabic,
            "subtitle": self.subtitle
        }

def is_arabic(text: str) -> bool:
    """Detects if text has > 30% Arabic character frequency."""
    if not text:
        return False
    arabic_chars = [c for c in text if '\u0600' <= c <= '\u06FF']
    return (len(arabic_chars) / len(text)) > 0.3

def detect_document_language(text: str) -> str:
    """Returns 'ar', 'en' or 'mixed' based on character frequency analysis."""
    if not text:
        return "en"
    arabic_chars = [c for c in text if '\u0600' <= c <= '\u06FF']
    english_chars = [c for c in text if 'a' <= c.lower() <= 'z']
    
    total = len(arabic_chars) + len(english_chars)
    if total == 0:
        return "en"
        
    ar_ratio = len(arabic_chars) / len(text)
    en_ratio = len(english_chars) / len(text)
    
    if ar_ratio > 0.3 and en_ratio > 0.3:
        return "mixed"
    elif ar_ratio > 0.3:
        return "ar"
    else:
        return "en"

def parse_arabic_html(html_string: str, selectors: dict) -> List[RawDocument]:
    """BeautifulSoup parsing of HTML, returning structured Raw Documents."""
    soup = BeautifulSoup(html_string, "html.parser")
    results = []
    
    items = soup.select(selectors.get("items", ""))
    for item in items:
        title_el = item.select_one(selectors.get("title", ""))
        date_el = item.select_one(selectors.get("date", ""))
        link_el = item.select_one(selectors.get("link", ""))
        summary_el = item.select_one(selectors.get("summary", "")) if selectors.get("summary") else None
        
        title = title_el.text.strip() if title_el else ""
        date_text = date_el.text.strip() if date_el else ""
        
        link = ""
        if link_el:
            link = link_el.get("href") or ""
        elif title_el and title_el.name == "a":
            link = title_el.get("href") or ""
            
        summary = summary_el.text.strip() if summary_el else ""
        
        # Handle MOHRE's specific pattern: title in Arabic, subtitle in English on same page
        subtitle = ""
        subtitle_el = item.select_one(".news-subtitle, .subtitle, .news-desc, .news-content")
        if subtitle_el:
            subtitle = subtitle_el.text.strip()
        else:
            # Look for span/div that has English text when the title is Arabic
            for sibling in item.find_all(["span", "div", "p"]):
                sib_text = sibling.text.strip()
                if sib_text and detect_document_language(sib_text) == "en" and detect_document_language(title) == "ar":
                    subtitle = sib_text
                    break
                    
        # Check Arabic contents ratio
        combined_text = f"{title} {summary} {subtitle}".strip()
        is_ar = is_arabic(combined_text)
        lang = detect_document_language(combined_text)
        
        full_text = f"{title}. {subtitle}. {summary}".strip()
        
        results.append(RawDocument(
            title=title,
            published_date=date_text,
            link=link,
            summary=summary,
            language=lang,
            full_text=full_text,
            is_arabic=is_ar,
            subtitle=subtitle
        ))
        
    return results

# --- Part 3: Claude Summariser Mock & Integration ---
class ComplianceAIResponse(BaseModel):
    title: str = Field(..., description="English title")
    summary: str = Field(..., description="English summary")
    obligations: List[str] = Field(..., description="Key obligations")
    effective_date: str = Field(..., description="Effective date (YYYY-MM-DD)")
    fine_aed: float = Field(..., description="Fine in AED")
    affected_companies: str = Field(..., description="Affected companies")
    urgency: str = Field(..., description="Urgency level")

    @field_validator("effective_date")
    @classmethod
    def validate_effective_date(cls, v: str) -> str:
        try:
            dt = datetime.strptime(v, "%Y-%m-%d")
        except ValueError:
            raise ValueError("effective_date must be in YYYY-MM-DD format")
        if not (2000 <= dt.year <= 2100):
            raise ValueError("effective_date must be between years 2000 and 2100")
        return v

    @field_validator("fine_aed")
    @classmethod
    def validate_fine_aed(cls, v: float) -> float:
        if v < 0 or v > 10000000:
            raise ValueError("fine_aed must be between 0 and 10,000,000 AED")
        return v

    @field_validator("urgency")
    @classmethod
    def validate_urgency(cls, v: str) -> str:
        if v.upper() not in ["CRITICAL", "HIGH", "MEDIUM", "LOW"]:
            raise ValueError("urgency must be one of CRITICAL, HIGH, MEDIUM, LOW")
        return v.upper()


def extract_json_from_response(text: str) -> str:
    start = text.find('{')
    end = text.rfind('}')
    if start != -1 and end != -1:
        return text[start:end+1]
    return text


async def call_antigravity_claude(prompt: str, model: str = None, max_tokens: int = 800) -> str:
    """Calls the real Anthropic API using the AsyncAnthropic client."""
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        raise ValueError("ANTHROPIC_API_KEY environment variable is not set")
    
    if model is None:
        model = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")
        
    import anthropic
    client = anthropic.AsyncAnthropic(api_key=api_key)
    
    message = await client.messages.create(
        model=model,
        max_tokens=max_tokens,
        system="You are a compliance assistant. You must output JSON only, matching the requested schema.",
        messages=[
            {"role": "user", "content": prompt}
        ]
    )
    return message.content[0].text


async def translate_and_summarise_arabic(arabic_text: str, source: dict) -> dict:
    """Generates English summaries using Claude Sonnet via real Anthropic API calls."""
    prompt = f"""You are a UAE regulatory compliance expert. The following is an Arabic regulatory document from {source['name']}.

Arabic text:
{arabic_text[:3000]}

Translate and summarize the document, and output a valid JSON object matching the following structure:
{{
  "title": "English title (1 line)",
  "summary": "English summary (3-4 sentences, plain language, no jargon)",
  "obligations": ["obligation 1", "obligation 2", ...],
  "effective_date": "YYYY-MM-DD (e.g. 2026-06-30)",
  "fine_aed": float (fine amount in AED as a number, e.g. 72000.0, or 0.0 if not mentioned),
  "affected_companies": "Which companies are affected (size, sector, jurisdiction)",
  "urgency": "CRITICAL, HIGH, MEDIUM, or LOW (must be one of these four uppercase strings)"
}}

Respond ONLY with this JSON object. Do not include markdown code blocks, backticks, or any introductory/concluding text."""

    model = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")
    response = await call_antigravity_claude(prompt, model=model, max_tokens=1000)
    
    clean_json = extract_json_from_response(response)
    parsed_data = json.loads(clean_json)
    
    # Run Pydantic validation
    validated_data = ComplianceAIResponse(**parsed_data)
    if hasattr(validated_data, "model_dump"):
        return validated_data.model_dump()
    return validated_data.dict()

# --- Part 4: UAE Priority Keywords Classifier ---
UAE_CRITICAL_KEYWORDS = [
    "غرامة", "عقوبة", "مخالفة", "إلزامي", "فوري", "تعليق", "إلغاء",
    "WPS", "Emiratization", "NAFIS", "wage protection", "labour ban",
    "trade licence suspension", "visa ban", "CBUAE circular",
    "DFSA enforcement", "VARA licence", "DHA violation"
]

UAE_HIGH_KEYWORDS = [
    "تعديل", "متطلبات", "الامتثال", "تاريخ السريان",
    "open banking", "operational resilience", "AML", "CFT",
    "data localisation", "consent requirement", "Emiratisation quota"
]

def classify_uae_priority(text: str) -> str:
    """Classifies regulatory priority level based on text keywords."""
    lowered = text.lower()
    if any(kw.lower() in lowered for kw in UAE_CRITICAL_KEYWORDS):
        return "critical"
    if any(kw.lower() in lowered for kw in UAE_HIGH_KEYWORDS):
        return "high"
    return "medium"

# --- Part 5: ChromaDB Mock Storage Store ---
class ChromaCollectionMock:
    def __init__(self, name: str):
        self.name = name
        self.store = []
        
    def add(self, ids: List[str], documents: List[str], metadatas: List[Dict[str, Any]]):
        for i, doc, meta in zip(ids, documents, metadatas):
            # Overwrite if ID already exists to mock updates
            self.store = [item for item in self.store if item["id"] != i]
            self.store.append({"id": i, "document": doc, "metadata": meta})
            
    def get(self, ids: List[str]) -> Dict[str, Any]:
        matched_docs = []
        matched_metas = []
        matched_ids = []
        for item in self.store:
            if item["id"] in ids:
                matched_docs.append(item["document"])
                matched_metas.append(item["metadata"])
                matched_ids.append(item["id"])
        return {
            "documents": matched_docs,
            "metadatas": matched_metas,
            "ids": matched_ids
        }
            
    def query(self, query_texts: List[str], n_results: int = 5) -> Dict[str, Any]:
        matched_docs = []
        matched_metas = []
        matched_ids = []
        for item in self.store:
            combined = item["document"].lower() + " " + item["metadata"].get("translated_title", "").lower()
            if any(q.lower() in combined for q in query_texts):
                matched_docs.append(item["document"])
                matched_metas.append(item["metadata"])
                matched_ids.append(item["id"])
        return {
            "documents": [matched_docs[:n_results]],
            "metadatas": [matched_metas[:n_results]],
            "ids": [matched_ids[:n_results]]
        }

uae_regulations_collection = ChromaCollectionMock("uae_regulations")
uae_enforcement_collection = ChromaCollectionMock("uae_enforcement")

# --- Part 6: Query Routing ---
UAE_QUERY_SIGNALS = [
    "UAE", "Dubai", "Abu Dhabi", "DIFC", "ADGM", "MOHRE", "CBUAE", "DFSA", "VARA",
    "WPS", "Emiratization", "Emirates ID", "trade licence", "free zone",
    "الإمارات", "دبي", "أبوظبي"
]

def route_compliance_query(query: str) -> str:
    """Routes query to uae collections if UAE signals are found, else default."""
    if any(sig.lower() in query.lower() for sig in UAE_QUERY_SIGNALS):
        return "uae_regulations"
    return "general_regulations"

# --- Part 7: UAE Regulatory Calendar ---
def get_next_uae_deadline(current_date: date) -> str:
    """Builds compliance calendar and gets next deadline from current_date."""
    year = current_date.year
    deadlines = [
        (date(year, 1, 31), "CBUAE quarterly liquidity report (banks)"),
        (date(year, 3, 31), "Emiratization quarterly review"),
        (date(year, 4, 30), "DFSA annual report filing"),
        (date(year, 6, 30), "WPS compliance audit period"),
        (date(year, 7, 31), "MOHRE annual Emiratization report"),
        (date(year, 10, 31), "DHA health insurance renewal cycle"),
        (date(year, 12, 31), "Annual Emiratization target assessment")
    ]
    if year == 2026:
        deadlines.append((date(2026, 6, 30), "WPS 2.0 enhanced requirements effective (2026 only)"))
    
    deadlines.sort(key=lambda x: x[0])
    
    next_dl = None
    for dl_date, label in deadlines:
        if dl_date >= current_date:
            next_dl = (dl_date, label)
            break
            
    if not next_dl:
        # Roll over to next year
        next_year = year + 1
        deadlines = [
            (date(next_year, 1, 31), "CBUAE quarterly liquidity report (banks)"),
            (date(next_year, 3, 31), "Emiratization quarterly review"),
            (date(next_year, 4, 30), "DFSA annual report filing"),
            (date(next_year, 6, 30), "WPS compliance audit period"),
            (date(next_year, 7, 31), "MOHRE annual Emiratization report"),
            (date(next_year, 10, 31), "DHA health insurance renewal cycle"),
            (date(next_year, 12, 31), "Annual Emiratization target assessment")
        ]
        deadlines.sort(key=lambda x: x[0])
        for dl_date, label in deadlines:
            if dl_date >= current_date:
                next_dl = (dl_date, label)
                break
                
    if next_dl:
        dl_date, label = next_dl
        days_left = (dl_date - current_date).days
        
        # Format the title specifically for WPS on June 30
        if dl_date.month == 6 and dl_date.day == 30:
            display_label = "WPS deadline"
        else:
            display_label = label
            
        month_map = {
            1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June",
            7: "July", 8: "August", 9: "September", 10: "October", 11: "November", 12: "December"
        }
        month_name = month_map[dl_date.month]
        
        return f"{display_label}: {month_name} {dl_date.day} ({days_left} days)"
        
    return ""

# --- Normalise Document Helper ---
def normalize_document(raw_doc: RawDocument, source: dict, priority: str = None, reviewed: bool = False, reviewed_by: str = None, reviewed_at: str = None) -> dict:
    """Translates RawDocument to target frontend structure."""
    if priority is None:
        priority = classify_uae_priority(raw_doc.full_text)
    
    doc_id = f"reg-{source['id']}-{abs(hash(raw_doc.title)) % 10000000}"
    
    return {
        "id": doc_id,
        "title": raw_doc.title,
        "summary": raw_doc.summary,
        "fullText": raw_doc.full_text,
        "sourceUrl": raw_doc.link or source["url"],
        "regulator": source["code"],
        "jurisdiction": source["jurisdiction"],
        "publishedDate": raw_doc.published_date,
        "priority": priority,
        "category": source.get("categories", ["general"])[0],
        "keywords": list(source.get("categories", [])),
        "reviewed": reviewed,
        "reviewed_by": reviewed_by,
        "reviewed_at": reviewed_at
    }


# --- Part 8: Live HTTP Scraper status and Fetcher ---
CRAWLER_STATUS = {
    src["id"]: {
        "last_attempt_at": None,
        "last_success_at": None,
        "status": "pending",
        "error_message": None,
        "items_found": 0
    }
    for src in UAE_SOURCES
}

async def fetch_regulator_html(source: dict) -> str:
    """Fetches the raw HTML from the regulator URL with timeout and retry backoff."""
    url = source["url"]
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
    }
    
    max_retries = 3
    timeout = 10.0
    
    async with httpx.AsyncClient(headers=headers, follow_redirects=True, timeout=timeout) as client:
        for attempt in range(max_retries):
            try:
                resp = await client.get(url)
                if resp.status_code == 200:
                    return resp.text
                elif resp.status_code in [500, 502, 503, 504]:
                    if attempt < max_retries - 1:
                        backoff = 2.0 ** attempt
                        logger.warning(f"Transient error {resp.status_code} for {source['id']}. Retrying in {backoff}s...")
                        await asyncio.sleep(backoff)
                        continue
                resp.raise_for_status()
            except (httpx.HTTPError, httpx.TimeoutException) as e:
                if attempt < max_retries - 1:
                    backoff = 2.0 ** attempt
                    logger.warning(f"Connection error/timeout for {source['id']}: {e}. Retrying in {backoff}s...")
                    await asyncio.sleep(backoff)
                    continue
                raise e
    raise httpx.HTTPError("Failed to fetch page after retries")

MIN_CRAWL_INTERVAL_SECONDS = 14400

async def crawl_regulator(source: dict, force: bool = False) -> List[RawDocument]:
    """
    Crawls a single regulator. Respects the crawl interval, handles retries/timeouts,
    parses HTML, and updates the global CRAWLER_STATUS.
    """
    source_id = source["id"]
    status_entry = CRAWLER_STATUS.get(source_id)
    if not status_entry:
        status_entry = {
            "last_attempt_at": None,
            "last_success_at": None,
            "status": "pending",
            "error_message": None,
            "items_found": 0
        }
        CRAWLER_STATUS[source_id] = status_entry

    now = datetime.now()
    if not force and status_entry["last_success_at"]:
        try:
            last_success = datetime.fromisoformat(status_entry["last_success_at"])
            elapsed = (now - last_success).total_seconds()
            if elapsed < MIN_CRAWL_INTERVAL_SECONDS:
                logger.info(f"Skipping crawl for {source_id}: minimum interval not met ({int(elapsed)}s elapsed < {MIN_CRAWL_INTERVAL_SECONDS}s).")
                return []
        except ValueError:
            pass

    status_entry["last_attempt_at"] = now.isoformat()
    
    try:
        html = await fetch_regulator_html(source)
        raw_docs = parse_arabic_html(html, source["selectors"])
        
        status_entry["status"] = "success"
        status_entry["last_success_at"] = now.isoformat()
        status_entry["error_message"] = None
        status_entry["items_found"] = len(raw_docs)
        
        logger.info(f"Successfully crawled {source_id}. Found {len(raw_docs)} items.")
        return raw_docs
    except Exception as e:
        err_msg = f"{type(e).__name__}: {str(e)}"
        logger.error(f"Error crawling regulator {source_id}: {err_msg}")
        
        status_entry["status"] = "failed"
        status_entry["error_message"] = err_msg
        
        return []

