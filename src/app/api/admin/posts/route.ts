import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit, errorResponse, HttpError, requireStaff } from "@/lib/als/auth";
import { POST_CATEGORIES, POST_STATUSES, toPostDTO } from "@/lib/als/posts";

export const dynamic = "force-dynamic";

// Blog posts for the admin portal (CLAUDE.md sections 6 and 10).
// Staff can read, managers write and publish, only the owner deletes.

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DEFAULT_AUTHOR = "Aquatic Link Solutions";
const ALT_MESSAGE = "Add a short description of the cover photo (alt text). It is read aloud to people who cannot see it.";
const MAX_TAGS = 8;

type Body = {
  id?: string;
  title?: string;
  slug?: string | null;
  excerpt?: string;
  body?: string;
  coverUrl?: string | null;
  coverAlt?: string | null;
  category?: string;
  tags?: string[] | string | null;
  author?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status?: string;
  publishAt?: string | null;
};

type PostRow = NonNullable<Awaited<ReturnType<typeof db.post.findUnique>>>;

type PostData = {
  title: string;
  excerpt: string;
  body: string;
  coverUrl: string | null;
  coverAlt: string | null;
  category: string;
  tags: string;
  author: string;
  seoTitle: string | null;
  seoDescription: string | null;
  status: string;
  publishAt: Date | null;
};

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function optText(v: unknown): string | null {
  const t = text(v);
  return t ? t : null;
}

function parseTags(v: unknown): string {
  if (v === null || v === undefined) return "";
  const list = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : null;
  if (!list) throw new HttpError(400, "Tags must be a list or words separated by commas.");
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of list) {
    const t = text(raw).replace(/,/g, " ").replace(/\s+/g, " ");
    if (!t) continue;
    if (t.length > 40) throw new HttpError(400, `The tag "${t.slice(0, 40)}" is too long (40 characters at most).`);
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(t);
  }
  if (tags.length > MAX_TAGS) throw new HttpError(400, `Use ${MAX_TAGS} tags at most.`);
  return tags.join(",");
}

function parseDate(v: unknown): Date | null {
  if (v === null || v === undefined || v === "") return null;
  if (v instanceof Date) return v;
  if (typeof v !== "string") throw new HttpError(400, "The publish date is not a valid date and time.");
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new HttpError(400, "The publish date is not a valid date and time.");
  return d;
}

// Validates the full record after merging an update onto the stored post.
function validate(b: Body, current?: PostRow): PostData {
  const get = <K extends keyof Body>(k: K): unknown => (b[k] !== undefined ? b[k] : (current as Record<string, unknown> | undefined)?.[k]);

  const title = text(get("title"));
  if (title.length < 3) throw new HttpError(400, "Enter a title of at least 3 characters.");
  if (title.length > 140) throw new HttpError(400, "The title is too long (140 characters at most).");

  const excerpt = text(get("excerpt"));
  if (excerpt.length < 20 || excerpt.length > 240)
    throw new HttpError(400, "The summary must be 20 to 240 characters. A one or two sentence summary for lists and Google results.");

  const body = typeof get("body") === "string" ? (get("body") as string).replace(/\s+$/, "") : "";
  if (!body.trim()) throw new HttpError(400, "Write the post before saving.");
  if (body.length > 200_000) throw new HttpError(400, "The post is too long to save. Split it into two posts.");

  const category = text(get("category"));
  if (!(POST_CATEGORIES as readonly string[]).includes(category))
    throw new HttpError(400, `Choose a category: ${POST_CATEGORIES.join(", ")}.`);

  const tags = b.tags !== undefined ? parseTags(b.tags) : current?.tags ?? "";

  const author = text(get("author")) || DEFAULT_AUTHOR;
  if (author.length > 80) throw new HttpError(400, "The author name is too long (80 characters at most).");

  const coverUrl = optText(get("coverUrl"));
  const coverAlt = optText(get("coverAlt"));
  if (coverUrl && !/^(https:\/\/|\/)/.test(coverUrl)) throw new HttpError(400, "The cover photo address must start with / or https://, for example /blog/cage-farming-volta.jpg.");
  if (coverUrl && !coverAlt) throw new HttpError(400, ALT_MESSAGE);
  if (coverAlt && coverAlt.length > 200) throw new HttpError(400, "The cover photo description is too long (200 characters at most).");

  const seoTitle = optText(get("seoTitle"));
  if (seoTitle && seoTitle.length > 65) throw new HttpError(400, "The search title is too long (65 characters at most).");
  const seoDescription = optText(get("seoDescription"));
  if (seoDescription && seoDescription.length > 160) throw new HttpError(400, "The search description is too long (160 characters at most).");

  let status = text(get("status")) || "DRAFT";
  if (!(POST_STATUSES as readonly string[]).includes(status)) throw new HttpError(400, "Choose Draft, Scheduled or Published.");

  const now = new Date();
  let publishAt = b.publishAt !== undefined ? parseDate(b.publishAt) : current?.publishAt ?? null;

  if (status === "SCHEDULED") {
    if (!publishAt) throw new HttpError(400, "Choose a future date and time to schedule the post.");
    if (publishAt <= now) {
      // A scheduled post whose time has passed is already live. Saving an edit keeps it live.
      const unchanged = current?.status === "SCHEDULED" && current.publishAt?.getTime() === publishAt.getTime();
      if (!unchanged) throw new HttpError(400, "Choose a future date and time to schedule the post.");
      status = "PUBLISHED";
    }
  } else if (status === "PUBLISHED") {
    // Publishing goes live now. A post that is already live keeps its original date.
    if (!publishAt || publishAt > now) publishAt = now;
  }

  return { title, excerpt, body, coverUrl, coverAlt, category, tags, author, seoTitle, seoDescription, status, publishAt };
}

// Returns a unique slug, adding -2, -3 ... when another post already has it.
async function uniqueSlug(base: string, ownId?: string): Promise<string> {
  const root = base || "post";
  if (!SLUG.test(root)) throw new HttpError(400, "The web address can use only lowercase letters, numbers and hyphens.");
  let candidate = root;
  for (let n = 2; n < 500; n++) {
    const hit = await db.post.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!hit || hit.id === ownId) return candidate;
    candidate = `${root}-${n}`;
  }
  throw new HttpError(400, "Choose a different web address for this post.");
}

function slugFrom(input: unknown, title: string): string {
  const raw = text(input);
  if (!raw) return slugify(title);
  if (SLUG.test(raw)) return raw;
  return slugify(raw);
}

function statusText(p: { status: string; publishAt: Date | null }): string {
  if (p.status === "DRAFT") return "draft";
  const when = p.publishAt ? p.publishAt.toISOString().slice(0, 16).replace("T", " ") : "now";
  return p.status === "SCHEDULED" ? `scheduled for ${when} UTC` : `published ${when} UTC`;
}

// GET: every post, newest change first
export async function GET(req: NextRequest) {
  try {
    await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const posts = await db.post.findMany({ orderBy: { updatedAt: "desc" } });
    return NextResponse.json({ posts: posts.map(toPostDTO) });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// POST: write a new post
export async function POST(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const b = (await req.json()) as Body;
    const data = validate(b);
    const slug = await uniqueSlug(slugFrom(b.slug, data.title));
    const p = await db.post.create({ data: { ...data, slug } });
    await audit(staff.name, "POST_ADD", `${p.title} (/blog/${p.slug}), ${statusText(p)}`);
    return NextResponse.json({ ok: true, post: toPostDTO(p) });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// PATCH: change any field. The merged record is checked as a whole.
export async function PATCH(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const b = (await req.json()) as Body;
    if (!b.id) throw new HttpError(400, "Missing post id.");
    const current = await db.post.findUnique({ where: { id: b.id } });
    if (!current) throw new HttpError(404, "Post not found. It may have been deleted.");

    const data = validate(b, current);
    const slug = b.slug === undefined ? current.slug : await uniqueSlug(slugFrom(b.slug, data.title), current.id);
    const p = await db.post.update({ where: { id: current.id }, data: { ...data, slug } });

    const changed = (Object.keys(data) as (keyof PostData)[])
      .filter((k) => {
        const a = data[k];
        const c = current[k];
        if (a instanceof Date || c instanceof Date) return (a as Date | null)?.getTime() !== (c as Date | null)?.getTime();
        return a !== c;
      })
      .map((k) => (k === "body" ? "body" : k === "publishAt" ? `publishAt=${data.publishAt?.toISOString() ?? "none"}` : `${k}=${String(data[k] ?? "none").slice(0, 60)}`));
    if (slug !== current.slug) changed.push(`slug=${slug}`);
    await audit(staff.name, "POST_EDIT", `${p.title} (${statusText(p)}): ${changed.length ? changed.join(", ") : "no changes"}`);
    return NextResponse.json({ ok: true, post: toPostDTO(p) });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// DELETE ?id=...: remove a post for good
export async function DELETE(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "OWNER");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) throw new HttpError(400, "Missing post id.");
    const p = await db.post.delete({ where: { id } }).catch(() => null);
    if (!p) throw new HttpError(404, "Post not found.");
    await audit(staff.name, "POST_DELETE", `${p.title} (/blog/${p.slug})`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
