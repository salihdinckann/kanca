// "How is the risk score calculated?" section. Texts and numbers: lib/score.ts.

import type { Lang } from "@/lib/i18n";
import { SCORE_TEXT } from "@/lib/score";

const BAND_STYLE = [
  { bar: "bg-sea", text: "text-sea", width: "40%" },
  { bar: "bg-sand", text: "text-sand", width: "30%" },
  { bar: "bg-bobber", text: "text-bobber", width: "30%" },
];

function Points({ value }: { value: string }) {
  const tone = value.startsWith("−") ? "text-sea" : value.startsWith("+") ? "text-bobber" : "text-paper";
  return <span className={`w-16 shrink-0 whitespace-nowrap font-display text-[15px] font-semibold tabular-nums ${tone}`}>{value}</span>;
}

export function ScoreSection({ lang }: { lang: Lang }) {
  const s = SCORE_TEXT[lang];
  return (
    <section id="score" className="relative scroll-mt-16 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="reveal lg:sticky lg:top-28 lg:self-start">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            <span className="h-px w-6 bg-bobber" />
            {s.kicker}
          </p>
          <h2 className="mt-5 max-w-sm font-display text-3xl font-semibold leading-tight text-paper sm:text-4xl">{s.title}</h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted">{s.intro}</p>

          {/* the three verdict ranges */}
          <div className="mt-8 max-w-sm" aria-label={s.bands.map(([l, r]) => `${l} ${r}`).join(", ")}>
            <div className="flex h-2.5 gap-[3px] overflow-hidden rounded-full">
              {BAND_STYLE.map((b, i) => (
                <span key={i} className={`${b.bar} h-full`} style={{ width: b.width }} />
              ))}
            </div>
            <div className="mt-3 flex gap-[3px]">
              {s.bands.map(([label, range], i) => (
                <div key={label} style={{ width: BAND_STYLE[i].width }}>
                  <p className={`text-sm font-semibold ${BAND_STYLE[i].text}`}>{label}</p>
                  <p className="font-mono text-[11px] text-faint">{range}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 max-w-sm rounded-2xl border border-sand/30 bg-sand/[0.06] p-5">
            <p className="font-display text-base font-semibold text-sand">{s.notPercentTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.notPercentBody}</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="reveal glass rounded-2xl p-6">
            <h3 className="font-display text-xl font-semibold text-paper">{s.fixedTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.fixedNote}</p>
            <ul className="mt-4 divide-y divide-line">
              {s.fixed.map(([pts, text]) => (
                <li key={pts} className="flex items-baseline gap-4 py-2.5">
                  <Points value={pts} />
                  <span className="text-[15px] leading-relaxed text-paper/90">{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal glass rounded-2xl p-6" style={{ transitionDelay: "0.12s" }}>
            <h3 className="font-display text-xl font-semibold text-paper">{s.sumTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.sumNote}</p>
            <div className="mt-2">
              {s.groups.map((g) => (
                <div key={g.title} className="mt-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">{g.title}</p>
                  <ul className="mt-1.5 divide-y divide-line">
                    {g.rows.map(([pts, text]) => (
                      <li key={text} className="flex items-baseline gap-4 py-2">
                        <Points value={pts} />
                        <span className="text-[15px] leading-relaxed text-paper/90">{text}</span>
                      </li>
                    ))}
                  </ul>
                  {g.note && <p className="mt-1.5 text-xs text-faint">{g.note}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="reveal glass rounded-2xl p-6" style={{ transitionDelay: "0.24s" }}>
            <h3 className="font-display text-xl font-semibold text-paper">{s.ruleTitle}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.ruleBody}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
