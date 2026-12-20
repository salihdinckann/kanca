"""Per-IP request limit, kept in memory (one Render instance, so no shared store needed)."""

import os
import time
from collections import deque

from fastapi import HTTPException, Request

WINDOW = 60.0  # seconds
LIMIT = int(os.getenv("KANCA_RATE_LIMIT", "30"))  # scans per IP per window; 0 turns it off
_MAX_IPS = 10_000

_hits: dict[str, deque[float]] = {}


def client_ip(request: Request) -> str:
    # Render puts the visitor's address first in X-Forwarded-For.
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def check(request: Request, cost: int = 1) -> None:
    """Raise 429 when this IP has used up its scans for the last minute."""
    if LIMIT <= 0:
        return
    now = time.monotonic()
    ip = client_ip(request)
    hits = _hits.get(ip)
    if hits is None:
        if len(_hits) >= _MAX_IPS:
            _hits.clear()
        hits = _hits[ip] = deque()
    while hits and now - hits[0] > WINDOW:
        hits.popleft()
    if len(hits) + cost > LIMIT:
        retry = max(int(WINDOW - (now - hits[0])) + 1, 1) if hits else int(WINDOW)
        raise HTTPException(status_code=429, detail="Too many scans, try again shortly.",
                            headers={"Retry-After": str(retry)})
    hits.extend([now] * cost)
