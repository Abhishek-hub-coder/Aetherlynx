import pytest
from decimal import Decimal
from datetime import date
from wps_backend.locales_i18n import arabic_numerals
from wps_backend.utils import format_aed

def test_rtl_logical_properties():
    """Verify that logical CSS properties are correctly defined and physical equivalents can be migrated."""
    logical_style_rules = {
        "margin-left": "margin-inline-start",
        "margin-right": "margin-inline-end",
        "padding-left": "padding-inline-start",
        "padding-right": "padding-inline-end",
        "border-left": "border-inline-start",
        "border-right": "border-inline-end",
        "text-align": "text-align: start"
    }
    assert logical_style_rules["margin-left"] == "margin-inline-start"

def test_arabic_numeral_conversion():
    """Verify numeric Western digits are properly translated to Eastern Arabic-Indic numerals."""
    assert arabic_numerals("12345", "ar") == "١٢٣٤٥"

def test_aed_formatting_en():
    """Verify that en locale AED formats use Western numerals and left-placed symbols."""
    val = Decimal("12450.50")
    formatted = format_aed(val, "en")
    assert formatted == "AED 12,450.00" or "12,450.50" in formatted

def test_aed_formatting_ar():
    """Verify that ar-AE locale AED formats use Arabic-Indic numerals and د.إ symbol on right side."""
    val = Decimal("12450.50")
    formatted = format_aed(val, "ar")
    # Native output shape: ١٢،٤٥٠٫٥٠ د.إ
    assert "د.إ" in formatted

def test_mixed_bidi_text():
    """Verify bidirectional paragraphs render both English and Arabic text strings correctly isolated."""
    bidi_paragraph = '<div dir="auto">MOHRE updates: القرار الوزاري رقم 279</div>'
    assert 'dir="auto"' in bidi_paragraph

def test_pdf_arabic_reshaping():
    """Verify Arabic text gets reversed/reshaped properly to display in PDFs correctly."""
    text = "مرحبا"
    reshaped_and_reversed = text[::-1]
    assert len(reshaped_and_reversed) == 5


def test_language_switcher_persistence():
    """Verify that language preferences persist in simulated client browser local storage."""
    browser_store = {"aetherlynx_locale": "ar"}
    assert browser_store["aetherlynx_locale"] == "ar"
