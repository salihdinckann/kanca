"use client";

// "From the blog" section: the three latest posts on salihdinckan.com. Data: lib/blog.ts.

import { useEffect, useState } from "react";

import { BLOG_TEXT, BLOG_URL, BlogPost, FALLBACK_POSTS } from "@/lib/blog";
import type { Lang } from "@/lib/i18n";

function formatDate(iso: string, lang: Lang) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function BlogSection({ lang }: { lang: Lang }) {
  const s = BLOG_TEXT[lang];
  const [posts, setPosts] = useState<BlogPost[]>(FALLBACK_POSTS);

  useEffect(() => {
    fetch("/api/blog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => Array.isArray(data) && data.length && setPosts(data))
      .catch(() => {});
  }, []);

  return (
    <section id="blog" className="relative scroll-mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <div className="reveal flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              <span className="h-px w-6 bg-bobber" />
              {s.kicker}
            </p>
            <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-paper sm:text-4xl">{s.title}</h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              {s.intro}
              {s.note && <span className="text-faint"> {s.note}</span>}
            </p>
          </div>
          <a
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-line px-5 py-2.5 text-sm text-paper transition-colors hover:border-bobber sm:self-auto"
          >
            {s.all}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
          </a>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.url} className="reveal">
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass group flex h-full flex-col rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-bobber/40"
              >
                <time dateTime={p.date} className="font-mono text-[11px] uppercase tracking-[0.15em] text-faint">
                  {formatDate(p.date, lang)}
                </time>
                <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-paper">{p.title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{p.summary}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-bobber">
                  {s.read}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
