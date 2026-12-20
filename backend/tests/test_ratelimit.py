"""Per-IP scan limit."""

from fastapi.testclient import TestClient

import app.main as main
from app import ratelimit


def test_limit_returns_429_per_ip(monkeypatch):
    monkeypatch.setattr(ratelimit, "LIMIT", 3)
    monkeypatch.setattr(ratelimit, "_hits", {})

    async def no_lookup(*_args):
        return None

    monkeypatch.setattr(main, "domain_age_days", no_lookup)
    monkeypatch.setattr(main, "safe_browsing_match", no_lookup)
    with TestClient(main.app) as c:
        a = {"X-Forwarded-For": "1.1.1.1"}
        for _ in range(3):
            assert c.post("/api/scan/url", json={"url": "google.com"}, headers=a).status_code == 200
        blocked = c.post("/api/scan/url", json={"url": "google.com"}, headers=a)
        assert blocked.status_code == 429
        assert int(blocked.headers["Retry-After"]) >= 1
        # Another visitor is not affected.
        b = {"X-Forwarded-For": "2.2.2.2, 10.0.0.1"}
        assert c.post("/api/scan/url", json={"url": "google.com"}, headers=b).status_code == 200


def test_text_scan_costs_more(monkeypatch):
    monkeypatch.setattr(ratelimit, "LIMIT", 4)
    monkeypatch.setattr(ratelimit, "_hits", {})
    with TestClient(main.app) as c:
        h = {"X-Forwarded-For": "3.3.3.3"}
        assert c.post("/api/scan/text", json={"text": "hello there"}, headers=h).status_code == 200
        assert c.post("/api/scan/text", json={"text": "hello there"}, headers=h).status_code == 429
