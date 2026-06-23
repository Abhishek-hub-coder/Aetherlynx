import httpx
import asyncio

URLS = {
    "cbuae": "https://www.centralbank.ae/en/latest-news",
    "dfsa": "https://www.dfsa.ae/news-and-alerts",
    "adgm": "https://www.adgm.com/media/announcements",
    "mohre": "https://www.mohre.gov.ae/en/news.aspx",
    "vara": "https://www.vara.ae/en/all-resources/",
    "sca_uae": "https://www.sca.gov.ae/en/open-data/sca-decisions.aspx",
    "dha": "https://www.dha.gov.ae/en/HSSRegulatoryAffairs/Pages/Circulars.aspx"
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

async def check_source(name, url):
    print(f"Testing {name}: {url}...")
    try:
        async with httpx.AsyncClient(headers=HEADERS, follow_redirects=True, timeout=10.0) as client:
            resp = await client.get(url)
            print(f"  Result for {name}: Status {resp.status_code}, Length: {len(resp.text)}")
            if resp.status_code == 200:
                print(f"  Snippet: {resp.text[:200].strip().replace('\n', ' ')}")
            else:
                print(f"  Failed: Status {resp.status_code}")
    except Exception as e:
        print(f"  Error testing {name}: {type(e).__name__} - {e}")

async def main():
    for name, url in URLS.items():
        await check_source(name, url)

if __name__ == "__main__":
    asyncio.run(main())
