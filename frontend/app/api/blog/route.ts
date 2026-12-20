// Latest blog posts as JSON, read from the blog's RSS feed and cached for six hours,
// so a new post shows up on Kanca without a redeploy.

import { BLOG_RSS, FALLBACK_POSTS, parseRss } from "@/lib/blog";

export const revalidate = 21600;

export async function GET() {
  try {
    const res = await fetch(BLOG_RSS, { next: { revalidate }, signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const posts = parseRss(await res.text());
      if (posts.length) return Response.json(posts);
    }
  } catch {}
  return Response.json(FALLBACK_POSTS);
}
