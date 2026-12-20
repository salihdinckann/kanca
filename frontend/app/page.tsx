"use client";

import { FormEvent, useEffect, useState } from "react";

import { BlogAd, BlogBanner, BlogSection } from "@/components/BlogSection";
import { SourceStrip } from "@/components/SourceStrip";
import { BrandMarquee, Faq, StatsBand, VerdictFlash } from "@/components/Extras";
import { HookScene, SceneState } from "@/components/HookScene";
import { LinkXray } from "@/components/LinkXray";
import { Logo } from "@/components/Logo";
import { Quiz } from "@/components/Quiz";
import { ScoreSection } from "@/components/ScoreSection";
import { SmsPhone } from "@/components/SmsPhone";
import { QUIZ_TEXT, SMS_TEXT, STATS_TEXT } from "@/lib/extras";
import { Engine, Lang, STRINGS, Verdict } from "@/lib/i18n";
import { EXTENSION_URL, OWNER, REPO_URL } from "@/lib/site";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type ScanResult = {
  url: string;
  risk_score: number;
  verdict: Verdict;
  reasons: string[];
  engine: Engine;
  domain_age_days: number | null;
  safe_browsing: "clean" | "match" | "skipped";
};

type Mode = "url" | "text";

const SEVERITY: Record<Verdict, number> = { safe: 0, suspicious: 1, dangerous: 2 };
const SLOW_AFTER_MS = 4000;
const REQUEST_TIMEOUT_MS = 90_000;

const TONE: Record<Verdict, { text: string; fill: string }> = {
  safe: { text: "text-sea", fill: "bg-sea" },
  suspicious: { text: "text-sand", fill: "bg-sand" },
  dangerous: { text: "text-bobber", fill: "bg-bobber" },
};

const EXAMPLES = [
  "https://www.garantibbva.com.tr",
  "https://ptt-kargo-teslimat.click/odeme",
  "http://paypal.com.secure-login.verify-account.xyz/signin",
];

function hostOf(url: string) {
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `http://${url}`).hostname;
  } catch {
    return url;
  }
}

function formatAge(days: number | null, lang: Lang) {
  if (days === null) return "—";
  const u = STRINGS[lang].units;
  if (days < 60) return `${days} ${u.day}`;
  if (days < 730) return `${Math.round(days / 30)} ${u.month}`;
  return `${Math.floor(days / 365)} ${u.year}`;
}

function useCountUp(target: number, duration = 800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (document.hidden) {
      setValue(target);
      return;
    }
    let frame: number;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

/** Adds `is-in` to .reveal / .reveal-line elements as they scroll into view.
 *  Re-runs when `dep` changes so elements re-rendered after a language switch get picked up too. */
function useReveal(dep: unknown) {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal:not(.is-in), .reveal-line:not(.is-in)");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}

function HookUnderline() {
  return (
    <svg
      className="pointer-events-none absolute -bottom-2 left-0 h-4 w-full overflow-visible sm:-bottom-3 sm:h-5"
      viewBox="0 0 200 20"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="draw"
        style={{ ["--len" as string]: 260, ["--delay" as string]: "0.5s", ["--dur" as string]: "1.1s" }}
        d="M2 12 C 50 16, 130 16, 184 11 C 196 10, 198 2, 191 1 C 186 0, 184 5, 188 7"
        fill="none"
        stroke="var(--color-bobber)"
        strokeWidth="3.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.3 18.3 4.6 18.3 4.6c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function ChromeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 8h9.2M8.5 14 3.9 6.1M15.5 14l-4.6 7.9" />
    </svg>
  );
}

function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="flex items-center font-mono text-xs">
      {(["tr", "en"] as const).map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="px-1 text-faint">/</span>}
          <button
            type="button"
            onClick={() => onChange(l)}
            aria-pressed={lang === l}
            className={`uppercase transition-colors ${lang === l ? "text-paper" : "text-faint hover:text-muted"}`}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
      <span className="h-px w-6 bg-bobber" />
      {children}
    </p>
  );
}

function ResultCard({ result, ms, lang }: { result: ScanResult; ms: number; lang: Lang }) {
  const t = STRINGS[lang];
  const tone = TONE[result.verdict];
  const v = t.verdict[result.verdict];
  const score = useCountUp(result.risk_score);
  const ticks = 25;

  return (
    <section id="scan-result" aria-live="polite" className={`glass card-in mt-8 scroll-mt-24 overflow-hidden rounded-2xl ${result.verdict === "dangerous" ? "shake" : ""}`}>
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] ${tone.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${tone.fill}`} />
            {v.label}
          </p>
          <h3 className="mt-3 font-display text-2xl font-semibold text-paper">{v.title}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{v.desc}</p>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">{t.result.riskScore}</p>
          <p className={`font-display text-6xl font-semibold leading-none tabular-nums ${tone.text}`}>{score}</p>
        </div>
      </div>

      {/* ruler-style meter */}
      <div className="flex gap-[3px] px-6" aria-hidden="true">
        {Array.from({ length: ticks }, (_, i) => (
          <span
            key={i}
            className={`h-3 flex-1 rounded-[2px] transition-colors duration-300 ${(i + 1) / ticks <= score / 100 ? tone.fill : "bg-line"}`}
          />
        ))}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px border-t border-line bg-line font-mono text-xs sm:grid-cols-[1.4fr_1.2fr_1fr_0.7fr]">
        {[
          [t.result.domain, hostOf(result.url)],
          [t.result.method, t.engine[result.engine]],
          [t.result.age, formatAge(result.domain_age_days, lang)],
          [t.result.duration, `${ms} ms`],
        ].map(([k, val]) => (
          <div key={k} className="min-w-0 bg-[#0f1927] px-6 py-3">
            <dt className="text-faint">{k}</dt>
            <dd className="mt-1 truncate text-paper" title={val}>
              {val}
            </dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-line px-6 py-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">{t.result.signals}</p>
        {result.reasons.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t.result.noSignals}</p>
        ) : (
          <ol className="mt-3 space-y-2.5">
            {result.reasons.map((r, i) => (
              <li key={r} className="line-in flex gap-4 text-sm text-paper/90" style={{ animationDelay: `${0.25 + i * 0.08}s` }}>
                <span className="w-5 shrink-0 font-mono text-xs leading-5 text-faint">{String(i + 1).padStart(2, "0")}</span>
                {r}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** Links found in a pasted message; the selected one is shown in full below. */
function LinkList({
  links,
  selected,
  onSelect,
  lang,
}: {
  links: ScanResult[];
  selected: number;
  onSelect: (i: number) => void;
  lang: Lang;
}) {
  const t = STRINGS[lang];
  return (
    <section id="scan-list" className="glass card-in mt-8 scroll-mt-24 overflow-hidden rounded-2xl">
      <p className="border-b border-line px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
        {t.linksFound.replace("{n}", String(links.length))}
      </p>
      <ul>
        {links.map((l, i) => {
          const tone = TONE[l.verdict];
          return (
            <li key={l.url} className="border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={selected === i}
                className={`line-in flex w-full items-center gap-4 px-6 py-3 text-left transition-colors hover:bg-paper/[0.03] ${
                  selected === i ? "bg-paper/[0.04]" : ""
                }`}
                style={{ animationDelay: `${0.1 + i * 0.07}s` }}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${tone.fill}`} />
                <span className="min-w-0 flex-1 truncate font-mono text-sm text-paper">{l.url}</span>
                <span className={`hidden font-mono text-[11px] uppercase tracking-[0.15em] sm:inline ${tone.text}`}>
                  {t.verdict[l.verdict].label}
                </span>
                <span className={`w-8 text-right font-display text-lg font-semibold tabular-nums ${tone.text}`}>{l.risk_score}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function worstIndex(links: ScanResult[]) {
  return links.reduce(
    (best, l, i) =>
      SEVERITY[l.verdict] > SEVERITY[links[best].verdict] ||
      (SEVERITY[l.verdict] === SEVERITY[links[best].verdict] && l.risk_score > links[best].risk_score)
        ? i
        : best,
    0,
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("tr");
  const [mode, setMode] = useState<Mode>("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [pending, setPending] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<"invalid" | "failed" | "busy" | "noLinks" | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [links, setLinks] = useState<ScanResult[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [ms, setMs] = useState(0);
  const [scanId, setScanId] = useState(0);
  const t = STRINGS[lang];

  useReveal(lang);

  // On phones the result appears below the fold; bring it into view once per scan.
  useEffect(() => {
    if (!scanId || window.innerWidth >= 1024) return;
    const id = setTimeout(() => {
      const el = document.getElementById("scan-list") ?? document.getElementById("scan-result");
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => clearTimeout(id);
  }, [scanId]);

  // Wake the API as soon as the page opens: on the free plan it sleeps after
  // 15 idle minutes, and waking takes ~50 s. By the time a link is pasted it
  // is usually ready.
  useEffect(() => {
    fetch(`${API_URL}/api/health`).catch(() => {});
  }, []);

  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return;
    }
    const id = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(id);
  }, [loading]);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("lang");
    } catch {}
    if (saved === "tr" || saved === "en") setLang(saved);
    else if (!navigator.language.toLowerCase().startsWith("tr")) setLang("en");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  async function post<T>(path: string, body: object): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(res.status === 429 ? "busy" : `HTTP ${res.status}`);
    return res.json();
  }

  async function scan(target: string, scanLang: Lang = lang) {
    const value = target.trim();
    if (value.length < 3) {
      setError("invalid");
      return;
    }
    setPending(value);
    setLoading(true);
    setError(null);
    setLinks(null);
    const started = performance.now();
    try {
      setResult(await post<ScanResult>("/api/scan/url", { url: value, lang: scanLang }));
      setMs(Math.round(performance.now() - started));
      setScanId((n) => n + 1);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error && e.message === "busy" ? "busy" : "failed");
    } finally {
      setLoading(false);
    }
  }

  async function scanMessage(message: string, scanLang: Lang = lang, keep = -1) {
    const value = message.trim();
    if (value.length < 3) {
      setError("invalid");
      return;
    }
    setPending("");
    setLoading(true);
    setError(null);
    setResult(null);
    const started = performance.now();
    try {
      const data = await post<{ links: ScanResult[] }>("/api/scan/text", { text: value, lang: scanLang });
      setMs(Math.round(performance.now() - started));
      if (data.links.length === 0) {
        setLinks(null);
        setError("noLinks");
        return;
      }
      setLinks(data.links);
      setSelected(keep >= 0 && keep < data.links.length ? keep : worstIndex(data.links));
      setScanId((n) => n + 1);
    } catch (e) {
      setLinks(null);
      setError(e instanceof Error && e.message === "busy" ? "busy" : "failed");
    } finally {
      setLoading(false);
    }
  }

  function changeMode(m: Mode) {
    if (m === mode) return;
    setMode(m);
    setError(null);
    setResult(null);
    setLinks(null);
  }

  function changeLang(l: Lang) {
    setLang(l);
    try {
      localStorage.setItem("lang", l);
    } catch {}
    // Re-run the last scan so the reasons come back in the new language.
    if (mode === "url" && result) scan(result.url, l);
    if (mode === "text" && links) scanMessage(text, l, selected);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (mode === "url") scan(url);
    else scanMessage(text);
  }

  const shown = mode === "text" ? (links?.[selected] ?? null) : result;
  const worst = links ? links[worstIndex(links)] : null;
  const sceneState: SceneState = loading
    ? "checking"
    : mode === "text" && worst
      ? worst.verdict
      : shown
        ? shown.verdict
        : "idle";
  const sceneHost = loading
    ? pending
      ? hostOf(pending)
      : "…"
    : shown
      ? hostOf(shown.url)
      : mode === "url" && url.trim()
        ? hostOf(url.trim())
        : "ptt-kargo-teslimat.click";

  const footerLinks = [
    OWNER.website && { href: OWNER.website, label: OWNER.website.replace(/^https?:\/\//, "") },
    OWNER.github && { href: OWNER.github, label: "GitHub" },
    OWNER.linkedin && { href: OWNER.linkedin, label: "LinkedIn" },
    OWNER.email && { href: `mailto:${OWNER.email}`, label: OWNER.email },
    { href: "/privacy", label: t.privacyPolicy },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <div className="aurora" aria-hidden="true" />
      {shown && <VerdictFlash key={`flash-${scanId}-${selected}`} verdict={shown.verdict} />}
      <div className="grid-bg h-[900px]" aria-hidden="true" />
      <header className="sticky top-0 z-40 border-b border-line bg-ink/60 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
          {/* A plain <a> on purpose: clicking the logo should fully reload the page, which <Link> wouldn't. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" aria-label="Kanca" className="transition-opacity hover:opacity-80">
            <Logo size="lg" />
          </a>
          <nav className="flex items-center gap-5 text-sm sm:gap-7">
            <a href="#how" className="hidden text-muted transition-colors hover:text-paper sm:block">
              {t.nav.how}
            </a>
            <a href="#quiz" className="hidden text-muted transition-colors hover:text-paper md:block">
              {t.nav.quiz}
            </a>
            <a href="#model" className="hidden text-muted transition-colors hover:text-paper sm:block">
              {t.nav.model}
            </a>
            <a href="#blog" className="hidden text-muted transition-colors hover:text-paper md:block">
              {t.nav.blog}
            </a>
            {/* Browser extensions don't run on phones, so the button only shows from sm up. */}
            <a
              href={EXTENSION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glow-bobber hidden items-center gap-2 rounded-full bg-bobber px-4 py-2 text-xs font-semibold text-ink transition-all hover:-translate-y-px hover:bg-[#ff7a52] sm:inline-flex"
            >
              <ChromeIcon />
              {t.nav.extension}
            </a>
            {REPO_URL && (
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.nav.source}
                className="text-muted transition-colors hover:text-paper"
              >
                <GitHubIcon />
              </a>
            )}
            <LangToggle lang={lang} onChange={changeLang} />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* ---------- hero ---------- */}
        <section className="relative mx-auto grid max-w-6xl gap-4 px-5 pb-24 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
          <div className="min-w-0">
            <a
              href={EXTENSION_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={t.extensionHint}
              className="rise-in group mb-7 hidden items-center sm:inline-flex gap-2.5 rounded-full border border-line bg-deep/70 py-1 pl-1.5 pr-3.5 text-xs text-muted backdrop-blur transition-colors hover:border-bobber/50 hover:text-paper"
            >
              <span className="relative flex h-5 items-center gap-1.5 rounded-full bg-sea/15 px-2 font-mono text-[10px] uppercase tracking-[0.15em] text-sea">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="ping-soft absolute inset-0 rounded-full bg-sea" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-sea" />
                </span>
                {lang === "tr" ? "Yeni" : "New"}
              </span>
              <span>
                {t.badge}
                <span className="hidden text-faint md:inline"> · {t.extensionHint}</span>
              </span>
              <span className="text-faint transition-transform group-hover:translate-x-0.5">→</span>
            </a>
            <div className="rise-in">
              <Kicker>{t.kicker}</Kicker>
            </div>
            <h1
              className="rise-in mt-6 font-display text-[2.4rem] font-semibold leading-[1.08] tracking-tight text-paper sm:text-6xl sm:leading-[1.05]"
              style={{ animationDelay: "0.08s" }}
            >
              {t.titleLead}
              <span className="text-gradient relative inline-block">
                {t.titleMark}
                <HookUnderline key={lang} />
              </span>
              {t.titleTail}
            </h1>
            <p className="rise-in mt-7 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base" style={{ animationDelay: "0.16s" }}>
              {t.subtitle}
            </p>

            <ul className="rise-in mt-6 hidden flex-wrap sm:flex gap-2 font-mono text-[11px] text-muted" style={{ animationDelay: "0.2s" }}>
              {[...t.proof, t.privacy].map((p) => (
                <li key={p} className="flex items-center gap-2 rounded-lg border border-line bg-deep/40 px-2.5 py-1.5">
                  <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-sea" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>

            <form onSubmit={onSubmit} className="rise-in mt-8" style={{ animationDelay: "0.24s" }}>
              <div role="tablist" className="mb-3 inline-flex gap-1 rounded-full border border-line bg-deep/60 p-1 font-mono text-[11px] uppercase tracking-[0.15em]">
                {(["url", "text"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => changeMode(m)}
                    className={`rounded-full px-4 py-1.5 transition-colors ${
                      mode === m ? "bg-paper/10 text-paper shadow-[inset_0_1px_0_rgba(236,230,217,0.08)]" : "text-faint hover:text-muted"
                    }`}
                  >
                    {t.modes[m]}
                  </button>
                ))}
              </div>
              <div
                className={`glass input-shell flex flex-col gap-1.5 rounded-2xl p-1.5 ${
                  mode === "url" ? "sm:flex-row" : ""
                }`}
              >
                <label className="flex-1">
                  <span className="sr-only">{t.inputLabel}</span>
                  {mode === "url" ? (
                    <input
                      type="text"
                      inputMode="url"
                      autoComplete="off"
                      spellCheck={false}
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder={t.placeholder}
                      className="w-full bg-transparent px-4 py-4 font-mono text-sm text-paper outline-none placeholder:text-faint"
                    />
                  ) : (
                    <textarea
                      rows={4}
                      maxLength={5000}
                      spellCheck={false}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder={t.textPlaceholder}
                      className="block w-full resize-y bg-transparent px-4 py-4 text-sm leading-relaxed text-paper outline-none placeholder:text-faint"
                    />
                  )}
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="glow-bobber group flex items-center justify-center gap-2 rounded-xl bg-bobber px-6 py-3.5 text-sm font-semibold text-ink transition-all hover:-translate-y-px hover:bg-[#ff7a52] disabled:cursor-wait disabled:opacity-80"
                >
                  {loading ? t.scanning : mode === "url" ? t.scan : t.scanText}
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <div className={`relative mx-4 h-px overflow-hidden ${loading ? "sweep" : ""}`} />
              {mode === "url" && !shown && !loading && url.trim().length > 3 && <LinkXray value={url} lang={lang} />}
            </form>

            <div className="rise-in mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs" style={{ animationDelay: "0.3s" }}>
              <span className="text-faint">{t.examples}:</span>
              {mode === "url" ? (
                EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => {
                      setUrl(ex);
                      scan(ex);
                    }}
                    className="max-w-full truncate rounded-full border border-line bg-deep/50 px-3 py-1 text-muted transition-colors hover:border-bobber/50 hover:text-paper"
                  >
                    {hostOf(ex)}
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setText(t.textExample);
                    scanMessage(t.textExample);
                  }}
                  className="rounded-full border border-line bg-deep/50 px-3 py-1 text-muted transition-colors hover:border-bobber/50 hover:text-paper"
                >
                  {t.textExampleLabel}
                </button>
              )}
            </div>

            {loading && slow && (
              <p role="status" className="card-in mt-6 flex items-start gap-3 text-sm text-muted">
                <span className="mt-1.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-sand" />
                {t.slow}
              </p>
            )}

            {error && (
              <p role="alert" className="card-in mt-8 rounded-xl border border-bobber/40 bg-bobber/[0.07] px-4 py-3 text-sm text-paper">
                {t[error]}
              </p>
            )}

            {mode === "text" && links && links.length > 1 && (
              <LinkList key={`list-${scanId}`} links={links} selected={selected} onSelect={setSelected} lang={lang} />
            )}

            {shown && <ResultCard key={`${scanId}-${selected}`} result={shown} ms={ms} lang={lang} />}

            {/* On phones the feature list sits below the result so the scan box stays on the first screen. */}
            <ul className="mt-8 flex flex-wrap gap-1.5 sm:hidden font-mono text-[11px] text-muted">
              {[...t.proof, t.privacy].map((p) => (
                <li key={p} className="flex items-center gap-2 rounded-lg border border-line bg-deep/40 px-2.5 py-1.5">
                  <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-sea" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden lg:block">
            <HookScene state={sceneState} host={sceneHost} label={t.scene[sceneState]} tease={lang === "tr" ? "Yemi ısırma!" : "Don't bite!"} />
          </div>
        </section>

        <SourceStrip lang={lang} />

        {/* ---------- how it works ---------- */}
        <section id="how" className="relative scroll-mt-16 border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="reveal lg:sticky lg:top-28 lg:self-start">
              <Kicker>{t.howKicker}</Kicker>
              <h2 className="mt-5 max-w-sm font-display text-3xl font-semibold leading-tight text-paper sm:text-4xl">{t.howTitle}</h2>
            </div>
            <ol className="relative">
              <span className="reveal-line absolute bottom-8 left-[5px] top-8 w-px bg-gradient-to-b from-sea/60 via-sea/25 to-transparent" aria-hidden="true" />
              {t.how.map(([depth, title, desc], i) => (
                <li key={i} className="reveal relative pb-5 pl-10 last:pb-0" style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span
                    className={`absolute left-0 top-7 h-[11px] w-[11px] rounded-full border-2 ${
                      i === 0 ? "border-bobber bg-bobber shadow-[0_0_12px_rgba(255,91,46,0.7)]" : "border-sea/70 bg-ink"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="glass rounded-2xl p-6 transition-colors duration-300 hover:border-sea/30">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
                        {String(i * 12).padStart(2, "0")} m · {depth}
                      </p>
                      <span className="font-display text-sm font-semibold text-faint/70">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-semibold text-paper">{title}</h3>
                    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- risk score ---------- */}
        <ScoreSection lang={lang} />

        <BlogBanner lang={lang} />

        {/* ---------- SMS phone ---------- */}
        <section id="sms" className="relative scroll-mt-16 overflow-hidden border-t border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_auto]">
            <div className="reveal">
              <Kicker>{SMS_TEXT[lang].kicker}</Kicker>
              <h2 className="mt-5 max-w-md font-display text-3xl font-semibold leading-tight text-paper sm:text-5xl">{SMS_TEXT[lang].title}</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{SMS_TEXT[lang].subtitle}</p>
            </div>
            <div className="reveal" style={{ transitionDelay: "0.12s" }}>
              <SmsPhone lang={lang} apiUrl={API_URL} />
            </div>
          </div>
        </section>

        {/* ---------- quiz ---------- */}
        <section id="quiz" className="relative scroll-mt-16 border-t border-line bg-gradient-to-b from-deep/50 to-transparent">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="reveal">
              <Kicker>{QUIZ_TEXT[lang].kicker}</Kicker>
              <h2 className="mt-5 max-w-sm font-display text-3xl font-semibold leading-tight text-paper sm:text-5xl">{QUIZ_TEXT[lang].title}</h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">{QUIZ_TEXT[lang].subtitle}</p>
            </div>
            <div className="reveal" style={{ transitionDelay: "0.12s" }}>
              <Quiz key={lang} lang={lang} />
            </div>
          </div>
        </section>

        {/* ---------- field data ---------- */}
        <section id="data" className="relative scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <div className="reveal mb-10">
              <Kicker>{STATS_TEXT[lang].kicker}</Kicker>
              <h2 className="mt-5 max-w-2xl font-display text-3xl font-semibold leading-tight text-paper sm:text-4xl">{STATS_TEXT[lang].title}</h2>
            </div>
            <StatsBand lang={lang} />
            <BrandMarquee lang={lang} />
          </div>
        </section>

        {/* ---------- model ---------- */}
        <section id="model" className="scroll-mt-16 border-t border-line bg-gradient-to-b from-deep/60 to-ink">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2">
            <div className="reveal">
              <Kicker>{t.modelKicker}</Kicker>
              <h2 className="mt-5 max-w-md font-display text-3xl font-semibold leading-tight text-paper sm:text-4xl">{t.modelTitle}</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{t.modelSubtitle}</p>
              <dl className="mt-10 grid grid-cols-2 gap-3">
                {t.metrics.map(([k, v]) => {
                  const n = parseFloat(v.replace("%", "").replace(",", "."));
                  const pct = n <= 1 ? n * 100 : n;
                  return (
                    <div key={k} className="glass rounded-2xl p-5">
                      <dt className="text-xs text-muted">{k}</dt>
                      <dd className="mt-2 font-display text-3xl font-semibold tabular-nums text-paper">{v}</dd>
                      <div className="mt-4 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                        <div className="meter-fill h-full rounded-full bg-gradient-to-r from-sea/60 to-sea" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="reveal space-y-4 self-end" style={{ transitionDelay: "0.15s" }}>
              <div className="glass rounded-2xl p-7">
              <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <div>
                  <p className="font-display text-4xl font-semibold text-faint line-through decoration-bobber decoration-[3px] sm:text-5xl">
                    {lang === "tr" ? "%99,6" : "99.6%"}
                  </p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.15em] text-faint">{t.v1}</p>
                </div>
                <svg viewBox="0 0 40 16" className="mb-8 h-4 w-10 shrink-0 text-faint" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M0 8h36M30 2l6 6-6 6" />
                </svg>
                <div>
                  <p className="font-display text-4xl font-semibold text-paper sm:text-5xl">{lang === "tr" ? "%85,4" : "85.4%"}</p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.15em] text-sea">{t.v2}</p>
                </div>
              </div>
              <h3 className="mt-10 font-display text-lg font-semibold text-paper">{t.leakTitle}</h3>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">{t.leakBody}</p>
              </div>

              <div className="glass rounded-2xl p-7">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <p className="font-display text-3xl font-semibold text-faint line-through decoration-bobber decoration-[3px]">
                    {lang === "tr" ? "%86,7" : "86.7%"}
                  </p>
                  <span className="font-mono text-faint">→</span>
                  <p className="font-display text-3xl font-semibold text-paper">{lang === "tr" ? "%16,7" : "16.7%"}</p>
                  <p className="w-full font-mono text-[11px] uppercase tracking-[0.15em] text-sea">{t.subLabel}</p>
                </div>
                <h3 className="mt-6 font-display text-lg font-semibold text-paper">{t.subTitle}</h3>
                <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">{t.subBody}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-16 border-t border-line">
          <Faq lang={lang} />
        </section>

        <BlogSection lang={lang} />
      </main>

      {/* ---------- footer ---------- */}
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 sm:grid-cols-[1fr_auto_auto] sm:gap-16 sm:px-8">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-faint">{t.disclaimer}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">{t.builtBy}</p>
            {OWNER.website ? (
              <a
                href={OWNER.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-paper underline decoration-transparent underline-offset-4 transition-colors hover:decoration-bobber"
              >
                {OWNER.name}
              </a>
            ) : (
              <p className="mt-3 text-paper">{OWNER.name}</p>
            )}
            <p className="mt-0.5 text-sm text-muted">{t.role}</p>
          </div>
          {footerLinks.length > 0 && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">{t.contact}</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="text-muted underline decoration-transparent underline-offset-4 transition-colors hover:text-paper hover:decoration-bobber"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="mx-auto max-w-6xl overflow-hidden px-5 sm:px-8">
          <p className="select-none font-display text-[26vw] font-semibold leading-[0.8] tracking-tighter text-paper/[0.035] lg:text-[17rem]" aria-hidden="true">
            kanca
          </p>
        </div>
      </footer>

      <BlogAd lang={lang} />
    </div>
  );
}
