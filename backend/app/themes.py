"""Scam themes in Turkish domain names.

USOM's phishing list is dominated by a handful of stories: fake car-rental
fleets, fake state offices (maliye, UYAP, e-Devlet), "investment" pages,
flower and order delivery, giveaways, appointment and application forms.
These words almost never appear in legitimate domains outside Turkey, and a
real Turkish business that uses one usually has an old domain, which the age
check already rewards. So a theme word is a nudge, not a verdict.
"""

import re

# theme key -> patterns matched against the registered label (letters only, no TLD)
THEMES: dict[str, tuple[str, ...]] = {
    "state": (
        "maliye", "hazine", "uyap", "edevlet", "turkiye", "emniyet", "jandarma",
        "adalet", "ceza", "egmgov", "gibgov", "govtr", "trgov", "sgkgov",
    ),
    "rental": ("kirala", "rentacar", r"rentcar(?!e)", "carrent", "arackira", "otokira", r"(?<!pro)filo(?![sfg])"),
    "investment": ("yatirim", "menkul", "borsa", "kripto", "halkaarz", "temettu"),
    "order": ("siparis", "kapinda", "teslimat", "cicek"),
    "giveaway": ("kampanya", "firsat", "indirim", "cekilis", "hediye", "bonus"),
    "form": ("basvuru", "randevu", "destek", "takip", "aidat", "tahsilat"),
}
_COMPILED = {key: re.compile("|".join(words)) for key, words in THEMES.items()}


def scam_theme(registered: str) -> str | None:
    """The first scam theme found in the registered domain's name, else None."""
    label = registered.split(".")[0].replace("-", "")
    label = re.sub(r"\d", "", label)
    for key, pattern in _COMPILED.items():
        if pattern.search(label):
            return key
    return None
