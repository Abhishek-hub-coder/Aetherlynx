import httpx
import asyncio
from bs4 import BeautifulSoup
import re

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

async def analyze_url(name, url):
    print(f"\n================= Analyzing {name} =================")
    async with httpx.AsyncClient(headers=HEADERS, follow_redirects=True, timeout=10.0) as client:
        resp = await client.get(url)
        if resp.status_code != 200:
            print(f"Failed to fetch {name}: {resp.status_code}")
            return
        
        soup = BeautifulSoup(resp.text, "html.parser")
        
        # Look for headlines (h1, h2, h3, h4)
        print("--- Headings ---")
        for tag in ["h1", "h2", "h3", "h4"]:
            elements = soup.find_all(tag)
            print(f"Found {len(elements)} {tag} elements.")
            for el in elements[:5]:
                print(f"  {tag}: '{el.text.strip()}' (attrs: {el.attrs})")
                
        # Look for links with date-like text or surrounding structures
        print("--- Links & Cards ---")
        # Let's search for divs/sections containing links that might be announcements
        count = 0
        for a in soup.find_all("a", href=True):
            parent = a.parent
            classes = parent.get("class", []) if parent else []
            # Check if link looks like an announcement link (e.g. has date or announcements in path)
            href = a["href"]
            if any(x in href.lower() for x in ["announcement", "media", "news", "press", "circular", "decision"]):
                print(f"  Relevant Link: href={href}, text='{a.text.strip()}', parent_class={classes}")
                count += 1
                if count >= 10:
                    break

async def main():
    await analyze_url("ADGM", "https://www.adgm.com/media/announcements")
    await analyze_url("SCA", "https://www.sca.gov.ae/en/open-data/sca-decisions.aspx")

if __name__ == "__main__":
    asyncio.run(main())
