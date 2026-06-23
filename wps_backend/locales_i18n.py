# Translation Dictionary & Number format conversion utility
from typing import Any

TRANSLATIONS = {

    "en": {
        "common": {
            "nav_home": "Home",
            "nav_salary": "My Salary",
            "nav_documents": "Documents",
            "nav_grievance": "File Grievance",
            "nav_info": "Know Rights",
            "button_login": "Log In",
            "button_submit": "Submit",
            "button_back": "Back",
            "error_msg": "Something went wrong. Please try again or call 800 60",
            "account_locked": "Your account is locked. Please contact HR to reset your PIN."
        },
        "salary": {
            "title": "Your Salary Slip",
            "basic_salary": "Basic Salary",
            "allowances": "Allowances",
            "deductions": "Deductions",
            "net_pay": "Net Pay",
            "payment_status_paid": "Salary Paid",
            "payment_status_pending": "Payment Processing",
            "payment_status_overdue": "Payment Overdue",
            "wps_reference": "WPS Confirmation Number"
        },
        "visa": {
            "type_residence": "Residence Visa",
            "type_passport": "Passport Copy",
            "status_valid": "Valid",
            "status_expired": "Expired",
            "expiry_warning": "Your visa expires in {days} days. Your employer has been notified."
        },
        "grievance": {
            "category_label": "Category of Complaint",
            "desc_label": "Explain what happened (at least 50 letters)",
            "anonymous_label": "Hide my name (Anonymous)",
            "ref_number": "Complaint Number",
            "hotline_text": "MOHRE Helpline: 800 60",
            "response_time": "We will review your complaint within 3 working days."
        }
    },
    "ar": {
        "common": {
            "nav_home": "الرئيسية",
            "nav_salary": "راتبي",
            "nav_documents": "مستنداتي",
            "nav_grievance": "تقديم شكوى",
            "nav_info": "اعرف حقوقك",
            "button_login": "تسجيل الدخول",
            "button_submit": "إرسال",
            "button_back": "رجوع",
            "error_msg": "حدث خطأ ما. يرجى المحاولة مرة أخرى أو الاتصال بالرقم 800 60",
            "account_locked": "تم قفل حسابك. يرجى الاتصال بالموارد البشرية لإعادة تعيين رمز المرور الخاص بك."
        },
        "salary": {
            "title": "قسيمة راتبك",
            "basic_salary": "الراتب الأساسي",
            "allowances": "البدلات",
            "deductions": "الاستقطاعات",
            "net_pay": "صافي الراتب",
            "payment_status_paid": "تم دفع الراتب",
            "payment_status_pending": "معالجة الدفع",
            "payment_status_overdue": "تأخر الدفع",
            "wps_reference": "رقم تأكيد نظام حماية الأجور (WPS)"
        },
        "visa": {
            "type_residence": "تأشيرة الإقامة",
            "type_passport": "نسخة جواز السفر",
            "status_valid": "صالح",
            "status_expired": "منتهي الصلاحية",
            "expiry_warning": "تنتهي صلاحية تأشيرتك خلال {days} يوماً. تم إخطار صاحب العمل الخاص بك."
        },
        "grievance": {
            "category_label": "فئة الشكوى",
            "desc_label": "اشرح ما حدث (على الأقل ٥٠ حرفاً)",
            "anonymous_label": "إخفاء اسمي (شكوى مجهولة)",
            "ref_number": "رقم الشكوى",
            "hotline_text": "خط مساعدة وزارة الموارد البشرية والتوطين: 800 60",
            "response_time": "سنقوم بمراجعة شكواك في غضون ٣ أيام عمل."
        }
    }
}

ARABIC_INDIC_DIGITS = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")

def arabic_numerals(num: Any, locale: str = "en") -> str:
    """Converts 0-9 digits to Arabic-Indic script equivalent when locale is Arabic or Urdu."""
    val_str = str(num)
    if locale in ["ar-AE", "ur-PK", "ar", "ur"]:
        return val_str.translate(ARABIC_INDIC_DIGITS)
    return val_str
