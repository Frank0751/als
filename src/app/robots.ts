import type { MetadataRoute } from "next";

// Generated robots rules (CLAUDE.md section 10). Staff and request pages are
// kept out of search; the sitemap lists everything public.
export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/request-list"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
