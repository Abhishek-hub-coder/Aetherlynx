// Utility module for Currency, Dates, and Arabic rendering formatters
export function formatCurrency(amount, currency = 'AED', locale = 'en-AE') {
  // Always use Intl.NumberFormat
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    currencyDisplay: 'symbol'
  }).format(amount);
}

export function formatArabicNumerals(number) {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(number).replace(/[0-9]/g, (w) => arabicDigits[+w]);
}

export function formatDate(dateVal, locale = 'en-AE', format = 'DD/MM/YYYY') {
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  
  if (locale === 'ar-AE' || locale === 'ar') {
    // Show Gregorian date in Arabic-Indic numerals
    const options = { year: 'numeric', month: 'numeric', day: 'numeric', calendar: 'gregory' };
    const formatted = new Intl.DateTimeFormat('ar-AE', options).format(d);
    return formatted; // Browser outputs natively with Arabic-Indic numerals
  }
  
  // Default en-AE: DD/MM/YYYY
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatFineExposure(shortfall, period = 'monthly', locale = 'en-AE') {
  const rate = 6000;
  const total = shortfall * rate;
  if (locale === 'ar-AE' || locale === 'ar') {
    const rate_ar = formatArabicNumerals(rate.toLocaleString('en-US'));
    const shortfall_ar = formatArabicNumerals(shortfall);
    const total_ar = formatArabicNumerals(total.toLocaleString('en-US'));
    return `د.إ ${rate_ar} × ${shortfall_ar} موظفين = د.إ ${total_ar}`;
  }
  return `AED ${rate.toLocaleString()} × ${shortfall} employees = AED ${total.toLocaleString()}`;
}

export function renderRegulationText(text, sourceLanguage) {
  if (sourceLanguage === 'ar') {
    return `<div dir="rtl" lang="ar" style="font-family: 'Noto Sans Arabic', Tahoma, sans-serif; line-height: 1.8; text-align: start; unicode-bidi: isolate;">${text}</div>`;
  }
  // If LTR with mixed Bidi segments
  return `<div style="unicode-bidi: isolate; text-align: start;">${text}</div>`;
}
