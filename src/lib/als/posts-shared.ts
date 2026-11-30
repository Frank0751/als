// Blog helpers with no database import, safe for client components such as
// the admin editor. Database queries live in ./posts.ts.

// Categories from CLAUDE.md section 3
export const POST_CATEGORIES = [
  "Fish farming guides",
  "Fingerling care",
  "Cage farming",
  "Training stories",
  "Company news",
] as const;

export const POST_STATUSES = ["DRAFT", "SCHEDULED", "PUBLISHED"] as const;

export type PostDTO = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverUrl: string | null;
  coverAlt: string | null;
  category: string;
  tags: string[];
  author: string;
  seoTitle: string | null;
  seoDescription: string | null;
  status: string;
  publishAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/[#*_>`[\]()!-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function postDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" });
}

export const categorySlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
