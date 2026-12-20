"use client";

// Blog promotion for salihdinckan.com, in three places: an inline banner between
// sections (BlogBanner), a floating card on desktop (BlogAd) and the "From the blog"
// section near the bottom (BlogSection). Data: lib/blog.ts.

import { useEffect, useState } from "react";

import { BLOG_TEXT, BLOG_URL, BlogPost, FALLBACK_POSTS, coverOf } from "@/lib/blog";
import type { Lang } from "@/lib/i18n";

let cached: Promise<BlogPost[] | null> | null = null;

/** The latest posts: the built-in list at first, then the live RSS list once it arrives. */
function useBlogPosts() {
  const [posts, setPosts] = useState<BlogPost[]>(FALLBACK_POSTS);
  useEffect(() => {
    cached ??= fetch("/api/blog")
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    let live = true;
    cached.then((data) => live && Array.isArray(data) && data.length > 0 && setPosts(data));
    return () => {
      live = false;
    };
  }, []);
  return posts;
}

function formatDate(iso: string, lang: Lang) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// The covers have a near-black edge (#0b0d0f), so a letterboxed cover blends in.
function BlogCover({ post, className = "", contain = false }: { post: BlogPost; className?: string; contain?: boolean }) {
  const src = coverOf(post.url);
  return (
    <div className={`relative aspect-[16/9] overflow-hidden ${contain ? "bg-[#0b0d0f]" : "bg-deep"} ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          width={960}
          height={540}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full ${contain ? "object-contain" : "object-cover"} transition-transform duration-500 group-hover:scale-[1.04]`}
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-deep to-ink font-display text-2xl font-semibold text-paper/30">
          salihdinckan.com
        </div>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
      →
    </span>
  );
}

/** Wide ad-style banner for the newest post, placed between two sections. */
export function BlogBanner({ lang }: { lang: Lang }) {
  const s = BLOG_TEXT[lang];
  const post = useBlogPosts()[0];
  return (
    <div id="blog-banner" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="reveal glass group grid overflow-hidden rounded-3xl transition-colors hover:border-bobber/40 md:grid-cols-[1.35fr_1fr]"
        >
          <BlogCover post={post} className="md:aspect-auto md:h-full" contain />
          <div className="flex flex-col justify-center p-7 sm:p-8">
            <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-faint">
              <span className="whitespace-nowrap rounded-full bg-bobber px-2 py-0.5 font-semibold tracking-[0.12em] text-ink">{s.adNew}</span>
              {s.adLabel} · {formatDate(post.date, lang)}
            </p>
            <h3 title={post.title} className="mt-4 line-clamp-2 font-display text-xl font-semibold leading-snug text-paper lg:text-2xl">{post.title}</h3>
            <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-muted">{post.summary}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-bobber">
              {s.read}
              <Arrow />
            </span>
          </div>
        </a>
      </div>
    </div>
  );
}

/** Small floating card in the bottom-right corner on wide screens, cycling through the posts. */
export function BlogAd({ lang }: { lang: Lang }) {
  const s = BLOG_TEXT[lang];
  const posts = useBlogPosts();
  const [i, setI] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [atSection, setAtSection] = useState(false);
  const [closed, setClosed] = useState(true);

  useEffect(() => {
    try {
      setClosed(sessionStorage.getItem("blogAdClosed") === "1");
    } catch {
      setClosed(false);
    }
    const onScroll = () => setScrolled(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Hide while the banner or the blog section is on screen: no need to show the post twice.
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setAtSection(visible.size > 0);
    });
    for (const id of ["blog-banner", "blog"]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (posts.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % posts.length), 8000);
    return () => clearInterval(id);
  }, [posts.length]);

  function close() {
    setClosed(true);
    try {
      sessionStorage.setItem("blogAdClosed", "1");
    } catch {}
  }

  const post = posts[i % posts.length];
  const shown = scrolled && !atSection && !closed;

  return (
    <aside
      aria-label={s.adLabel}
      aria-hidden={!shown}
      className={`fixed bottom-6 right-6 z-30 hidden w-[280px] transition-all duration-500 lg:block ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-line bg-deep shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
        <button
          type="button"
          onClick={close}
          aria-label={s.close}
          tabIndex={shown ? 0 : -1}
          className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-sm text-paper/80 backdrop-blur transition-colors hover:text-paper"
        >
          ✕
        </button>
        <a key={post.url} href={post.url} target="_blank" rel="noopener noreferrer" tabIndex={shown ? 0 : -1} className="group card-in block">
          <BlogCover post={post} />
          <div className="p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
              {s.adLabel} · {formatDate(post.date, lang)}
            </p>
            <p className="mt-1.5 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-paper">{post.title}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-bobber">
              {s.read}
              <Arrow />
            </span>
          </div>
        </a>
        {posts.length > 1 && (
          <div className="flex gap-1 px-4 pb-3" aria-hidden="true">
            {posts.map((p, n) => (
              <span key={p.url} className={`h-0.5 flex-1 rounded-full ${n === i % posts.length ? "bg-bobber" : "bg-paper/15"}`} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

/** "From the blog" section: the three latest posts with their covers. */
export function BlogSection({ lang }: { lang: Lang }) {
  const s = BLOG_TEXT[lang];
  const posts = useBlogPosts();

  return (
    <section id="blog" className="relative scroll-mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <div className="reveal flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {/* The kicker is a domain name: uppercase it by English rules (I, not İ). */}
            <p lang="en" className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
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
            <Arrow />
          </a>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <li key={p.url} className="reveal">
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-bobber/40"
              >
                <BlogCover post={p} />
                <div className="flex flex-1 flex-col p-6">
                  <time dateTime={p.date} className="font-mono text-[11px] uppercase tracking-[0.15em] text-faint">
                    {formatDate(p.date, lang)}
                  </time>
                  <h3 title={p.title} className="mt-3 line-clamp-2 font-display text-lg font-semibold leading-snug text-paper">{p.title}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{p.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-bobber">
                    {s.read}
                    <Arrow />
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
