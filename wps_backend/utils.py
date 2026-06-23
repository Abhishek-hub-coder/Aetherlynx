from decimal import Decimal

def format_aed(amount: Decimal, locale: str = "en") -> str:
    """
    Format monetary amounts in AED.
    - locale 'en' -> 'AED 12,450.00'
    - locale 'ar' -> '١٢،٤٥٠٫٠٠ د.إ' (RTL indic mapping)
    """
    # Force decimal structure representation
    amount_dec = Decimal(amount).quantize(Decimal("0.01"))
    en_val = f"{amount_dec:,.2f}"
    
    if locale.lower() == "ar":
        digit_map = {
            "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤",
            "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩",
            ",": "،", ".": "٫"
        }
        ar_val = "".join(digit_map.get(char, char) for char in en_val)
        return f"{ar_val} د.إ"
        
    return f"AED {en_val}"
