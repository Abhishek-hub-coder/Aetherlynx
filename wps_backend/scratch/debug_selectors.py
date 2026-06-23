import httpx
import asyncio
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

async def debug_adgm():
    url = "https://www.adgm.com/media/announcements"
    print("\n=== Debugging ADGM ===")
    async with httpx.AsyncClient(headers=HEADERS, follow_redirects=True, timeout=10.0) as client:
        resp = await client.get(url)
        if resp.status_code != 200:
            print(f"Failed to fetch ADGM: {resp.status_code}")
            return
        
        soup = BeautifulSoup(resp.text, "html.parser")
        
        # Test item selector
        items = soup.select(".announcement-item, .media-item")
        print(f"Found {len(items)} items using '.announcement-item, .media-item'")
        
        # If no items found, print some element names/classes to find correct selector
        if len(items) == 0:
            print("No items found. Printing some class names in HTML to debug:")
            # Find all divs with class list or item
            divs = soup.find_all("div", class_=True)
            classes = set()
            for div in divs:
                for cls in div["class"]:
                    if any(x in cls.lower() for x in ["announcement", "news", "item", "article"]):
                        classes.add(cls)
            print(f"Found relevant classes: {classes}")
            
            # Let's check common structure
            links = soup.find_all("a", href=True)
            print(f"Total links: {len(links)}")
            for l in links[:5]:
                print(f"  Link: href={l['href']}, text={l.text.strip()}")

async def debug_sca():
    url = "https://www.sca.gov.ae/en/open-data/sca-decisions.aspx"
    print("\n=== Debugging SCA ===")
    async with httpx.AsyncClient(headers=HEADERS, follow_redirects=True, timeout=10.0) as client:
        resp = await client.get(url)
        if resp.status_code != 200:
            print(f"Failed to fetch SCA: {resp.status_code}")
            return
        
        soup = BeautifulSoup(resp.text, "html.parser")
        items = soup.select(".sca-item, .decision-item")
        print(f"Found {len(items)} items using '.sca-item, .decision-item'")
        
        if len(items) == 0:
            print("No items found. Relevant classes:")
            divs = soup.find_all("div", class_=True)
            classes = set()
            for div in divs:
                for cls in div["class"]:
                    if any(x in cls.lower() for x in ["item", "decision", "row"]):
                        classes.add(cls)
            print(f"Found relevant classes: {classes}")
            
            # Print first few table rows or divs
            for table in soup.find_all("table")[:2]:
                print("Found table in SCA page")

async def main():
    await debug_adgm()
    await debug_sca()

if __name__ == "__main__":
    asyncio.run(main())
