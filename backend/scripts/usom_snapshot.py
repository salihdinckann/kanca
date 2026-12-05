"""Rebuild app/data/usom_snapshot.txt.gz from USOM's full phishing list.

Run from backend/:  python -m scripts.usom_snapshot
Takes about a minute; commit the new file so the server starts with it.
"""

import asyncio

import httpx

from app.feeds import SNAPSHOT, Feeds


async def main() -> None:
    f = Feeds()
    async with httpx.AsyncClient(headers={"User-Agent": "Kanca/1.2 (+https://kanca.salihdinckan.com)"}) as client:
        await f._usom(client)
    n = f.save_snapshot()
    print(f"{n} hosts up to {f.usom_latest} -> {SNAPSHOT} ({SNAPSHOT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    asyncio.run(main())
