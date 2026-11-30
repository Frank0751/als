/**
 * Add or update the blog posts in src/content/posts.ts without touching any
 * other data. Safe to run on a database that already has orders, applications
 * or posts written in the admin editor.
 * Run: bun scripts/upsert-posts.ts   (or: npx tsx scripts/upsert-posts.ts)
 */
import { PrismaClient } from "@prisma/client";
import { POSTS } from "../src/content/posts";

const db = new PrismaClient();

async function main() {
  for (const p of POSTS) {
    const data = {
      title: p.title,
      excerpt: p.excerpt,
      body: p.body,
      coverUrl: p.coverUrl,
      coverAlt: p.coverAlt,
      category: p.category,
      tags: p.tags.join(","),
      author: p.author,
      seoTitle: p.seoTitle ?? null,
      seoDescription: p.seoDescription ?? null,
      status: "PUBLISHED",
      publishAt: new Date(p.publishAt),
    };
    await db.post.upsert({ where: { slug: p.slug }, create: { slug: p.slug, ...data }, update: data });
    console.log(`Saved post: /blog/${p.slug}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
