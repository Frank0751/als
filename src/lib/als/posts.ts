// Blog posts: shared by the public blog, the sitemap and the admin editor.

import { db } from "@/lib/db";
import type { PostDTO } from "./posts-shared";

export { POST_CATEGORIES, POST_STATUSES, readingMinutes, postDate, categorySlug } from "./posts-shared";
export type { PostDTO } from "./posts-shared";


type Row = NonNullable<Awaited<ReturnType<typeof db.post.findFirst>>>;

export function toPostDTO(p: Row): PostDTO {
  return {
    ...p,
    tags: p.tags ? p.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
    publishAt: p.publishAt ? p.publishAt.toISOString() : null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

/** Public when not a draft and its publish time has passed. */
const publicWhere = () => ({ status: { not: "DRAFT" }, publishAt: { lte: new Date() } });

export async function getPublishedPosts(opts: { category?: string; take?: number } = {}): Promise<PostDTO[]> {
  const rows = await db.post.findMany({
    where: { ...publicWhere(), ...(opts.category ? { category: opts.category } : {}) },
    orderBy: { publishAt: "desc" },
    take: opts.take,
  });
  return rows.map(toPostDTO);
}

export async function getPublishedPost(slug: string): Promise<PostDTO | null> {
  const p = await db.post.findFirst({ where: { slug, ...publicWhere() } });
  return p ? toPostDTO(p) : null;
}
