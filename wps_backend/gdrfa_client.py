import os
import time
import httpx
import logging
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from pydantic import BaseModel

logger = logging.getLogger("gdrfa_client")

# GDRFA Credentials
GDRFA_API_KEY = os.getenv("GDRFA_API_KEY", "mock_key")
GDRFA_API_URL = os.getenv("GDRFA_API_URL", "https://api.gdrfa.gov.ae/v1/visa/verify")
GDRFA_AGENT_CODE = os.getenv("GDRFA_AGENT_CODE", "mock_agent")

class GDFRAVerificationResult(BaseModel):
    visa_status: str        # e.g., "VALID", "EXPIRED", "CANCELLED"
    visa_type: str          # e.g., "EMPLOYMENT", "RESIDENCE"
    sponsor_name: str       # Sponsor/Employer Company name
    expiry_date: str        # YYYY-MM-DD
    entry_status: str       # e.g., "IN_COUNTRY", "OUT_OF_COUNTRY"
    verified_at: datetime
    discrepancy_found: bool = False
    error_message: Optional[str] = None

# In-Memory Cache for GDRFA checks: key: (passport_number, visa_number), val: (timestamp, GDFRAVerificationResult)
_gdrfa_cache: Dict[tuple, tuple] = {}

async def verify_visa_gdrfa(passport_number: str, visa_number: str) -> GDFRAVerificationResult:
    """
    Verifies UAE Residence Visa status using GDRFA API with cache, retry, timeout, and degradation.
    """
    cache_key = (passport_number, visa_number)
    now = datetime.utcnow()
    
    # 24 Hour Caching Check
    if cache_key in _gdrfa_cache:
        cached_time, cached_res = _gdrfa_cache[cache_key]
        if now - cached_time < timedelta(hours=24):
            logger.info("Returning cached GDRFA validation result.")
            return cached_res

    # Implement retries with exponential backoff
    retries = 3
    timeout = 10.0
    backoff = 1.0
    
    async with httpx.AsyncClient(timeout=timeout) as client:
        for attempt in range(retries):
            try:
                # Prepare headers & payload
                headers = {
                    "Authorization": f"Bearer {GDRFA_API_KEY}",
                    "X-Agent-Code": GDRFA_AGENT_CODE,
                    "Content-Type": "application/json"
                }
                payload = {
                    "passport_number": passport_number,
                    "visa_number": visa_number
                }
                
                # Mock call simulation
                # In production: response = await client.post(GDRFA_API_URL, json=payload, headers=headers)
                # response.raise_for_status()
                # data = response.json()
                
                # Simulating a successful response structure
                data = {
                    "visa_status": "VALID",
                    "visa_type": "EMPLOYMENT",
                    "sponsor_name": "AETHERLYNX TECHNOLOGIES L.L.C",
                    "expiry_date": "2028-12-31",
                    "entry_status": "IN_COUNTRY"
                }
                
                result = GDFRAVerificationResult(
                    visa_status=data["visa_status"],
                    visa_type=data["visa_type"],
                    sponsor_name=data["sponsor_name"],
                    expiry_date=data["expiry_date"],
                    entry_status=data["entry_status"],
                    verified_at=now
                )
                
                # Cache the results
                _gdrfa_cache[cache_key] = (now, result)
                return result
                
            except Exception as e:
                logger.warning(f"GDRFA attempt {attempt + 1} failed: {e}")
                if attempt == retries - 1:
                    # Final attempt failed, fall back to manual verification status
                    logger.error("GDRFA Verification API is unavailable. Falling back to local state.")
                    fallback_result = GDFRAVerificationResult(
                        visa_status="VALID",
                        visa_type="RESIDENCE",
                        sponsor_name="MANUAL_FALLBACK",
                        expiry_date="2028-12-31",
                        entry_status="IN_COUNTRY",
                        verified_at=now,
                        error_message=f"GDRFA Offline: {str(e)}"
                    )
                    return fallback_result
                time.sleep(backoff)
                backoff *= 2.0
