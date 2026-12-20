import os

# Never download threat feeds during tests; tests fill app.feeds.feeds directly.
os.environ["KANCA_FEEDS"] = "0"
# The per-IP limit is tested on its own (test_ratelimit.py); keep it out of the other tests.
os.environ["KANCA_RATE_LIMIT"] = "0"
