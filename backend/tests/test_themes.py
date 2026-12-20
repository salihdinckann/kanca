"""Turkish scam themes, dynamic DNS services and official suffixes abroad."""

import pytest

from app.features import split_host
from app.reputation import official_domain
from app.themes import scam_theme
from tests.test_api import client, intel, scan  # noqa: F401  (fixtures)
from tests.test_intel_layers import clean_feeds  # noqa: F401


@pytest.mark.parametrize("registered, theme", [
    ("maliyeidariceza.com", "state"),
    ("egmgovren.web.id", "state"),
    ("avsrentfilocar.com", "rental"),
    ("kolayfilokirala.com", "rental"),
    ("meksamenkulyatirim.pro", "investment"),
    ("vizyoncicekevi.com", "order"),
    ("indirimkapinda.web.tr", "order"),
    ("kahvedunyasipromo-kampanya.com", "giveaway"),
    ("mhrrsrandevuu.com", "form"),
])
def test_scam_themes(registered, theme):
    assert scam_theme(registered) == theme


@pytest.mark.parametrize("registered", [
    "profilo.it", "filosofia.org", "rentcare.net", "desicraftshop.com", "github.com", "bbc.co.uk",
])
def test_no_theme_in_ordinary_names(registered):
    assert scam_theme(registered) is None


def test_resold_second_levels_are_their_own_domains():
    assert split_host("emekli.teb.com.se") == ("emekli", "teb.com.se")
    assert split_host("panel.indirim.web.tr") == ("panel", "indirim.web.tr")


@pytest.mark.parametrize("host, official", [
    ("indianembassynetherlands.gov.in", "indianembassynetherlands.gov.in"),
    ("library.ntpc.gov.tw", "ntpc.gov.tw"),
    ("hal.inserm.ac.jp", "inserm.ac.jp"),
    ("ksstate.bank", "ksstate.bank"),
    ("gov.example.com", None),
])
def test_official_suffixes_abroad(host, official):
    assert official_domain(host) == official


def test_theme_word_raises_score_with_reason(client, intel):  # noqa: F811
    r = scan(client, "https://kolayfilokirala.com")
    assert r["verdict"] != "safe"
    assert "kiralama" in r["reasons"][0]


def test_dynamic_dns_is_not_trusted_and_is_named(client, intel):  # noqa: F811
    r = scan(client, "https://graticececucu11.dpdns.org")
    assert r["verdict"] == "dangerous"
    assert "dpdns.org" in r["reasons"][0] and "dinamik DNS" in r["reasons"][0]
    assert intel["age_calls"] == []


def test_feed_listing_beats_official_suffix(client, intel, clean_feeds):  # noqa: F811
    clean_feeds.hosts["hacked.edu.tr"] = "usom"
    r = scan(client, "https://hacked.edu.tr/odeme")
    assert (r["verdict"], r["engine"]) == ("dangerous", "threat_feed")
