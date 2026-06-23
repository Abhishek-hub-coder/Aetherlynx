import os
import asyncio
import json
import sys

# Ensure backend modules can be imported
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from wps_backend.regulatory_crawler import translate_and_summarise_arabic

async def main():
    print("Testing real Anthropic API call with Arabic regulatory excerpts...")
    
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print("❌ Error: ANTHROPIC_API_KEY environment variable is not set.")
        print("Please run this script with ANTHROPIC_API_KEY set.")
        sys.exit(1)
        
    excerpts = [
        {
            "regulator": "MOHRE",
            "text": "تعلن وزارة الموارد البشرية والتوطين عن فرض غرامة قدرها 72000 درهم عن كل موطن لم يتم توظيفه وفقاً لنسب التوطين المحددة لعام 2026."
        },
        {
            "regulator": "CBUAE",
            "text": "تعميم من مصرف الإمارات العربية المتحدة المركزي رقم 123/2026 بشأن متطلبات السيولة ونظام حماية الأجور (WPS)، يسري من تاريخ 30 يونيو 2026."
        }
    ]
    
    for item in excerpts:
        regulator = item["regulator"]
        arabic_text = item["text"]
        print(f"\n--- Ingesting {regulator} Excerpt ---")
        print(f"Arabic Text: {arabic_text}")
        
        try:
            result = await translate_and_summarise_arabic(
                arabic_text,
                {"name": f"UAE {regulator}", "code": regulator}
            )
            print("🟢 Successfully parsed and validated by Pydantic!")
            print(json.dumps(result, indent=2))
        except Exception as e:
            print(f"❌ Failed to parse or validate: {e}")

if __name__ == "__main__":
    asyncio.run(main())
