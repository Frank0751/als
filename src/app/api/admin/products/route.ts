import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit, errorResponse, HttpError, requireStaff } from "@/lib/als/auth";

export const dynamic = "force-dynamic";

// Products and fingerling sizes for the admin portal (CLAUDE.md sections 4 and 6).
// Staff can read, managers add and edit, only the owner deletes.

const KINDS = ["FINGERLING", "MARKET"] as const;
const STOCK = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"] as const;
const AVAILABILITY = ["AVAILABLE", "LIMITED", "FULLY_BOOKED", "NEXT_CYCLE"] as const;
const ISO = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ALT_MESSAGE = "Add a short description of the photo (alt text). It is read aloud to people who cannot see it.";

type Tier = { minQty: number; price: number; label: string };

type Body = {
  id?: string;
  slug?: string | null;
  kind?: string;
  name?: string;
  category?: string;
  description?: string;
  spec?: string | null;
  price?: number | string;
  unit?: string;
  stockStatus?: string;
  availability?: string;
  availableFrom?: string | null;
  availabilityNote?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  priceTiers?: Tier[] | null;
  active?: boolean;
  position?: number;
};

type ProductData = {
  slug: string;
  kind: string;
  name: string;
  category: string;
  description: string;
  spec: string | null;
  price: number;
  unit: string;
  stockStatus: string;
  availability: string;
  availableFrom: string | null;
  availabilityNote: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  priceTiers: string | null;
  active: boolean;
  position: number;
};

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function optText(v: unknown): string | null {
  const t = text(v);
  return t ? t : null;
}

function parseTiers(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (!Array.isArray(v)) throw new HttpError(400, "Price tiers must be a list.");
  if (v.length === 0) return null;
  const tiers: Tier[] = v.map((raw) => {
    const t = raw as Partial<Tier>;
    const minQty = Math.floor(Number(t.minQty));
    const price = Number(t.price);
    if (!Number.isFinite(minQty) || minQty < 1) throw new HttpError(400, "Each price tier needs a minimum quantity of 1 or more.");
    if (!Number.isFinite(price) || price < 0) throw new HttpError(400, "Each price tier needs a price of 0 or more.");
    const label = text(t.label) || `${minQty.toLocaleString("en-GB")}+`;
    return { minQty, price, label };
  });
  tiers.sort((a, b) => a.minQty - b.minQty);
  return JSON.stringify(tiers);
}

// Validates the full record after merging an update onto the stored product.
function validate(b: Body, current?: ProductData): Omit<ProductData, "slug" | "position"> & { slugInput: string } {
  const get = <K extends keyof Body>(k: K) => (b[k] !== undefined ? b[k] : (current as Record<string, unknown> | undefined)?.[k]);

  const name = text(get("name"));
  if (!name) throw new HttpError(400, "Enter a name.");
  if (name.length > 120) throw new HttpError(400, "The name is too long (120 characters at most).");

  const kind = text(get("kind"));
  if (!(KINDS as readonly string[]).includes(kind)) throw new HttpError(400, "Choose fingerling or marketplace item.");

  const category = text(get("category"));
  if (!category) throw new HttpError(400, "Enter a category.");

  const description = text(get("description"));

  const price = Number(get("price"));
  if (!Number.isFinite(price) || price < 0) throw new HttpError(400, "Price must be 0 or more.");

  const unit = text(get("unit"));
  if (!unit) throw new HttpError(400, "Enter the unit, for example fingerling, each or pack.");

  const stockStatus = text(get("stockStatus")) || "IN_STOCK";
  if (!(STOCK as readonly string[]).includes(stockStatus)) throw new HttpError(400, "Choose a valid stock status.");

  const availability = text(get("availability")) || "AVAILABLE";
  if (!(AVAILABILITY as readonly string[]).includes(availability)) throw new HttpError(400, "Choose a valid availability.");

  const fromRaw = get("availableFrom");
  const availableFrom = optText(fromRaw);
  if (availableFrom && !ISO.test(availableFrom)) throw new HttpError(400, "The available-from date is not a valid date.");
  if (availability === "FULLY_BOOKED" && !availableFrom) throw new HttpError(400, "Fully booked needs the date it is booked until.");

  const imageUrl = optText(get("imageUrl"));
  const imageAlt = optText(get("imageAlt"));
  if (imageUrl && !imageAlt) throw new HttpError(400, ALT_MESSAGE);
  if (imageUrl && !/^(https?:\/\/|\/)/.test(imageUrl)) throw new HttpError(400, "The image address must start with https:// or /.");

  const priceTiers = b.priceTiers !== undefined ? parseTiers(b.priceTiers) : current?.priceTiers ?? null;

  const activeRaw = get("active");
  const active = activeRaw === undefined ? true : Boolean(activeRaw);

  return {
    slugInput: text(b.slug),
    kind,
    name,
    category,
    description,
    spec: optText(get("spec")),
    price: Math.round(price * 100) / 100,
    unit,
    stockStatus,
    availability,
    availableFrom,
    availabilityNote: optText(get("availabilityNote")),
    imageUrl,
    imageAlt,
    priceTiers,
    active,
  };
}

// Returns a unique slug, adding -2, -3 ... when another product already has it.
async function uniqueSlug(base: string, ownId?: string): Promise<string> {
  const root = base || "product";
  if (!SLUG.test(root)) throw new HttpError(400, "The web address can use only lowercase letters, numbers and hyphens.");
  let candidate = root;
  for (let n = 2; n < 500; n++) {
    const hit = await db.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!hit || hit.id === ownId) return candidate;
    candidate = `${root}-${n}`;
  }
  throw new HttpError(400, "Choose a different web address for this product.");
}

function serialize(p: Awaited<ReturnType<typeof db.product.findMany>>[number]) {
  let tiers: Tier[] | null = null;
  try {
    tiers = p.priceTiers ? (JSON.parse(p.priceTiers) as Tier[]) : null;
  } catch {
    tiers = null;
  }
  return { ...p, priceTiers: tiers, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() };
}

// GET: every product, including inactive ones
export async function GET(req: NextRequest) {
  try {
    await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const products = await db.product.findMany({ orderBy: [{ kind: "asc" }, { position: "asc" }, { name: "asc" }] });
    return NextResponse.json({ products: products.map(serialize) });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// POST: add a product or fingerling size
export async function POST(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const b = (await req.json()) as Body;
    const { slugInput, ...data } = validate(b);
    const slug = await uniqueSlug(slugify(slugInput) || slugify(data.name));
    let position = Math.floor(Number(b.position));
    if (!Number.isFinite(position)) {
      const last = await db.product.findFirst({ where: { kind: data.kind }, orderBy: { position: "desc" }, select: { position: true } });
      position = (last?.position ?? 0) + 1;
    }
    const p = await db.product.create({ data: { ...data, slug, position } });
    await audit(staff.name, "PRODUCT_ADD", `${p.name} (${p.kind === "FINGERLING" ? "fingerling" : "marketplace"}), ${p.slug}`);
    return NextResponse.json({ ok: true, id: p.id, slug: p.slug });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// PATCH: change any field. The merged record is checked as a whole.
export async function PATCH(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const b = (await req.json()) as Body;
    if (!b.id) throw new HttpError(400, "Missing product id.");
    const current = await db.product.findUnique({ where: { id: b.id } });
    if (!current) throw new HttpError(404, "Product not found.");

    const { slugInput, ...data } = validate(b, current);
    const slug =
      b.slug === undefined
        ? current.slug
        : await uniqueSlug(slugify(slugInput) || slugify(data.name), current.id);
    const position = b.position !== undefined && Number.isFinite(Number(b.position)) ? Math.floor(Number(b.position)) : current.position;

    await db.product.update({ where: { id: current.id }, data: { ...data, slug, position } });

    const changed = (Object.keys(data) as (keyof typeof data)[])
      .filter((k) => data[k] !== (current as Record<string, unknown>)[k])
      .map((k) => `${k}=${data[k] ?? "none"}`);
    if (slug !== current.slug) changed.push(`slug=${slug}`);
    if (position !== current.position) changed.push(`position=${position}`);
    await audit(staff.name, "PRODUCT_EDIT", `${data.name}: ${changed.length ? changed.join(", ") : "no changes"}`);
    return NextResponse.json({ ok: true, slug });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// DELETE ?id=...: remove a product. Saved order requests keep their own copy of the lines.
export async function DELETE(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "OWNER");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) throw new HttpError(400, "Missing product id.");
    const p = await db.product.delete({ where: { id } }).catch(() => null);
    if (!p) throw new HttpError(404, "Product not found.");
    await audit(staff.name, "PRODUCT_DELETE", `${p.name} (${p.slug})`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
