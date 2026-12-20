// Latest posts from the blog on salihdinckan.com, shown near the bottom of the page.
// The list is read from the blog's RSS feed (app/api/blog/route.ts); FALLBACK_POSTS
// is shown until that answers, or if it fails.

import type { Lang } from "@/lib/i18n";

export const BLOG_URL = "https://salihdinckan.com/blog/";
export const BLOG_RSS = "https://salihdinckan.com/rss.xml";

export type BlogPost = { title: string; url: string; summary: string; date: string };

// Cover images copied from the blog (public/blog/<slug>.webp, 960x540). A new post
// without one here gets the plain branded cover in BlogCover.
const COVERS = new Set(["sifre-kac-saniyede-kirilir", "wireshark-ile-http-ve-https", "fortigate-vm-vmware-kurulumu"]);

export function coverOf(url: string): string | null {
  const slug = url.replace(/\/+$/, "").split("/").pop() ?? "";
  return COVERS.has(slug) ? `/blog/${slug}.webp` : null;
}

export const FALLBACK_POSTS: BlogPost[] = [
  {
    title: "Şifren Kaç Saniyede Kırılır? Kendi Şifrelerimi hashcat ile Ekran Kartımda Denedim",
    url: "https://salihdinckan.com/blog/sifre-kac-saniyede-kirilir/",
    summary:
      "Kendi uydurduğum sekiz şifreyi kendi ekran kartımda hashcat ile kırmayı denedim. Asıl sürpriz, aynı şifrenin sitenin saklama biçimine göre 6 milisaniyede mi yoksa 92 yılda mı kırıldığıydı.",
    date: "2026-12-19",
  },
  {
    title: "Şifren Ağda Nasıl Görünüyor? Wireshark ile HTTP ve HTTPS'i Yan Yana İzledim",
    url: "https://salihdinckan.com/blog/wireshark-ile-http-ve-https/",
    summary:
      "Aynı giriş formunu önce HTTP, sonra HTTPS ile gönderip Wireshark'ta izledim. HTTP'de şifre düz metin olarak görünüyor. HTTPS'te şifre görünmüyor ama girdiğim sitenin adı hâlâ açıkta.",
    date: "2026-12-12",
  },
  {
    title: "VMware Workstation'a FortiGate-VM Kurulumu: OVF Dosyasından Web Arayüzüne",
    url: "https://salihdinckan.com/blog/fortigate-vm-vmware-kurulumu/",
    summary:
      "FortiGate-VM 7.0.10'u VMware Workstation'a kurup port1'e ev ağından IP vererek web arayüzüne bağlanmayı adım adım anlatıyorum.",
    date: "2026-12-06",
  },
];

export const BLOG_TEXT: Record<
  Lang,
  { kicker: string; title: string; intro: string; all: string; read: string; note: string; adLabel: string; adNew: string; close: string }
> = {
  tr: {
    kicker: "salihdinckan.com",
    title: "Blog yazıları",
    intro: "Kendi bilgisayarımda kurup kırdığım, ağda izlediğim deneyler. Her yazıda ne denediğimi, ne çıktığını ve senin için ne anlama geldiğini anlatıyorum.",
    all: "Tüm yazılar",
    read: "Yazıyı oku",
    note: "",
    adLabel: "Blogdan",
    adNew: "Yeni yazı",
    close: "Kapat",
  },
  en: {
    kicker: "salihdinckan.com",
    title: "Blog posts",
    intro: "Security experiments I set up, break and watch on the wire on my own machine: what I tried, what came out, and what it means for you.",
    all: "All posts",
    read: "Read the post",
    note: "Posts are in Turkish.",
    adLabel: "From the blog",
    adNew: "New post",
    close: "Close",
  },
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => {
      if (e[0] === "#") return String.fromCodePoint(parseInt(e[1].toLowerCase() === "x" ? e.slice(2) : e.slice(1), e[1].toLowerCase() === "x" ? 16 : 10));
      return ENTITIES[e] ?? m;
    })
    .trim();
}

function tag(item: string, name: string): string {
  const m = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : "";
}

/** Parse an RSS 2.0 feed into posts, newest first as the feed lists them. */
export function parseRss(xml: string, limit = 3): BlogPost[] {
  const posts: BlogPost[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const item = m[1];
    const url = tag(item, "link");
    const title = tag(item, "title");
    if (!url.startsWith("https://") || !title) continue;
    const parsed = new Date(tag(item, "pubDate"));
    posts.push({
      title,
      url,
      summary: tag(item, "description"),
      date: isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10),
    });
    if (posts.length === limit) break;
  }
  return posts;
}
