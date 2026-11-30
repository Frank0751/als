import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getPublishedPosts } from "@/lib/als/posts";

// Generated sitemap with every public page, product and published post
// (CLAUDE.md section 10). Set NEXT_PUBLIC_SITE_URL to the live domain.

export const dynamic = "force-dynamic";

const PAGES: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, freq: "weekly" },
  { path: "/about", priority: 0.8, freq: "monthly" },
  { path: "/operations", priority: 0.8, freq: "monthly" },
  { path: "/fingerlings", priority: 0.9, freq: "weekly" },
  { path: "/marketplace", priority: 0.7, freq: "weekly" },
  { path: "/training", priority: 0.9, freq: "weekly" },
  { path: "/training/apply", priority: 0.7, freq: "monthly" },
  { path: "/impact", priority: 0.7, freq: "monthly" },
  { path: "/partner", priority: 0.9, freq: "monthly" },
  { path: "/blog", priority: 0.8, freq: "weekly" },
  { path: "/faqs", priority: 0.5, freq: "monthly" },
  { path: "/contact", priority: 0.7, freq: "yearly" },
  { path: "/accessibility", priority: 0.3, freq: "yearly" },
  { path: "/privacy", priority: 0.3, freq: "yearly" },
  { path: "/terms", priority: 0.3, freq: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const [products, posts] = await Promise.all([
    db.product.findMany({ where: { kind: "MARKET", active: true }, select: { slug: true, updatedAt: true } }),
    getPublishedPosts(),
  ]);
  return [
    ...PAGES.map((p) => ({ url: `${base}${p.path}`, changeFrequency: p.freq, priority: p.priority })),
    ...products.map((p) => ({ url: `${base}/marketplace/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
