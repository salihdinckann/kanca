// A slowly scrolling strip of the services Kanca relies on. The logos belong to
// their owners and only say where the data comes from; each links to its source.

import type { Lang } from "@/lib/i18n";

type Source = { name: string; href: string; logo?: [src: string, height: number]; note: Record<Lang, string> };

const SOURCES: Source[] = [
  { name: "USOM", href: "https://www.usom.gov.tr", logo: ["/sources/usom.svg", 34], note: { tr: "Ulusal oltalama listesi", en: "Turkey's phishing list" } },
  { name: "Google Safe Browsing", href: "https://safebrowsing.google.com", logo: ["/sources/safe-browsing.svg", 32], note: { tr: "Google Safe Browsing", en: "Google Safe Browsing" } },
  { name: "OpenPhish", href: "https://openphish.com", logo: ["/sources/openphish.png", 24], note: { tr: "Canlı oltalama listesi", en: "Live phishing feed" } },
  { name: "Tranco", href: "https://tranco-list.eu", note: { tr: "En popüler 10.000 site", en: "Top 10,000 sites" } },
  { name: "RDAP", href: "https://about.rdap.org", note: { tr: "Alan adı yaşı", en: "Domain age" } },
  { name: "Chrome Web Store", href: "https://chromewebstore.google.com/detail/laldghnfbojaemahhoabgakiefhmdblm", logo: ["/sources/chrome-web-store.png", 30], note: { tr: "Chrome Web Store'da yayında", en: "Available in the Chrome Web Store" } },
];

const LABEL: Record<Lang, string> = { tr: "Kanca şu kaynakların verileriyle çalışır", en: "Kanca works with data from" };

function Tile({ s, lang, hidden }: { s: Source; lang: Lang; hidden?: boolean }) {
  return (
    <a
      href={s.href}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      title={s.note[lang]}
      className={`${hidden ? "dup " : ""}mr-4 flex h-14 shrink-0 items-center gap-3 rounded-xl bg-[#f7f5f0] px-5 text-[#1f2633] shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform hover:-translate-y-0.5`}
    >
      {s.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={s.logo[0]} alt={s.name} style={{ height: s.logo[1] }} className="w-auto" />
      ) : (
        <span className="font-sans text-xl font-bold tracking-tight">{s.name}</span>
      )}
      <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-[#6b7280]">{s.note[lang]}</span>
    </a>
  );
}

export function SourceStrip({ lang }: { lang: Lang }) {
  return (
    <section aria-label={LABEL[lang]} className="relative border-t border-line py-10">
      <p className="mx-auto max-w-6xl px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted sm:px-8">{LABEL[lang]}</p>
      <div className="marquee mt-5 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee-track flex w-max py-2">
          {SOURCES.map((s) => <Tile key={s.name} s={s} lang={lang} />)}
          {SOURCES.map((s) => <Tile key={`${s.name}-2`} s={s} lang={lang} hidden />)}
        </div>
      </div>
    </section>
  );
}
