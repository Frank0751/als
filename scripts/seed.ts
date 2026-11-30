/**
 * Seed script, ALS website (KB-2026-012)
 * Aquatic Link Solutions (ALS), Akuse, Eastern Region, Ghana
 * Run: bun scripts/seed.ts   (or: npx tsx scripts/seed.ts)
 *
 * Sample data for development and previews only. Fingerling sizes, prices and
 * marketplace items are placeholders until ALS sends its real list (CLAUDE.md
 * section 14); the public pages say so. No orders, reviews or other activity
 * is invented.
 */
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";
import { POSTS } from "../src/content/posts";

const db = new PrismaClient();

function hashSecret(secret: string): string {
  const salt = randomBytes(8).toString("hex");
  const hash = scryptSync(secret, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const FINGERLINGS = [
  {
    name: "Tilapia fingerlings, 2 to 4 g",
    category: "Nursery size",
    spec: "Average weight 2 to 4 g, for nursery ponds, hapas and tanks.",
    price: 0.85,
    tiers: [
      { minQty: 1000, price: 0.8, label: "1,000+" },
      { minQty: 5000, price: 0.75, label: "5,000+" },
    ],
    availability: "AVAILABLE",
  },
  {
    name: "Tilapia fingerlings, 5 to 8 g",
    category: "Standard size",
    spec: "Average weight 5 to 8 g, for stocking ponds and cages.",
    price: 1.2,
    tiers: [
      { minQty: 1000, price: 1.1, label: "1,000+" },
      { minQty: 5000, price: 1.05, label: "5,000+" },
    ],
    availability: "LIMITED",
  },
  {
    name: "Tilapia fingerlings, 10 to 15 g",
    category: "Advanced size",
    spec: "Average weight 10 to 15 g, for cages and larger ponds.",
    price: 1.8,
    tiers: [{ minQty: 5000, price: 1.62, label: "5,000+" }],
    availability: "FULLY_BOOKED",
    availableFrom: daysFromNow(45),
  },
  {
    name: "Tilapia juveniles, 20 to 30 g",
    category: "Juvenile size",
    spec: "Average weight 20 to 30 g, for a shorter grow-out.",
    price: 3.2,
    tiers: [],
    availability: "NEXT_CYCLE",
    availableFrom: daysFromNow(75),
  },
];

const MARKET = [
  { name: "Seine net, 30 m", category: "Nets", unit: "each", price: 1650, image: "/images/p-seine-net.png", alt: "A green seine net with floats laid out on grass", description: "A long net with floats and a weighted line, pulled through a pond to harvest fish." },
  { name: "Hand net, long handle", category: "Nets", unit: "each", price: 85, image: "/images/p-hand-net.png", alt: "A hand net with a long wooden handle", description: "A scoop net for catching and moving small numbers of fish." },
  { name: "Hapa net, 2 m by 2 m", category: "Nets", unit: "each", price: 320, image: "/images/p-hapa.png", alt: "A fine-mesh hapa net set in a pond", description: "A fine-mesh enclosure set inside a pond to hold fingerlings or broodstock." },
  { name: "Cast net", category: "Nets", unit: "each", price: 240, image: "/images/p-cast-net.png", alt: "A round cast net with a weighted edge", description: "A round net thrown by hand to take a sample of fish from a pond or cage." },
  { name: "Fish crate, 50 litres", category: "Harvesting equipment", unit: "each", price: 95, image: "/images/p-crates.png", alt: "Stacked plastic fish crates", description: "A vented, stackable crate for carrying harvested fish." },
  { name: "Pond aerator, paddle wheel", category: "Water and aeration", unit: "each", price: 4800, image: "/images/p-aerator.png", alt: "A paddle wheel aerator splashing water in a pond", description: "Moves pond water to add oxygen, used at night and in hot weather." },
  { name: "Water test kit", category: "Water and aeration", unit: "kit", price: 380, image: "/images/p-test-kit.png", alt: "A water test kit with small bottles and a colour chart", description: "Tests pond water for pH, ammonia and nitrite with a colour chart." },
  { name: "Pond thermometer", category: "Water and aeration", unit: "each", price: 45, image: "/images/p-thermometer.png", alt: "A floating pond thermometer", description: "A floating thermometer for checking water temperature." },
  { name: "Automatic fish feeder", category: "Feeding", unit: "each", price: 1250, image: "/images/p-feeder.png", alt: "An automatic feeder with a hopper on a stand", description: "A timer-driven feeder that releases feed at set times." },
  { name: "Tilapia feed, 4 mm pellets", category: "Feeding", unit: "bag", price: 420, image: "/images/p-feed.png", alt: "A bag of floating fish feed pellets", description: "Floating pellets for growing tilapia." },
  { name: "Chest waders", category: "Accessories", unit: "pair", price: 650, image: "/images/p-waders.png", alt: "A pair of rubber chest waders", description: "Waterproof waders for working in ponds." },
  { name: "Rubber work gloves", category: "Accessories", unit: "pair", price: 35, image: null, alt: null, description: "Gloves for handling fish and nets." },
];

async function main() {
  // Clear everything this script owns. Applications and sessions are cleared
  // too so a reseed gives a clean preview.
  await db.notifyRequest.deleteMany();
  await db.quoteRequest.deleteMany();
  await db.order.deleteMany();
  await db.product.deleteMany();
  await db.contactMessage.deleteMany();
  await db.emailLog.deleteMany();
  await db.auditLog.deleteMany();
  await db.trainingApplication.deleteMany();
  await db.farmSession.deleteMany();
  await db.siteContent.deleteMany();
  await db.post.deleteMany();
  await db.staff.deleteMany();

  for (const [i, f] of FINGERLINGS.entries()) {
    await db.product.create({
      data: {
        slug: slugify(f.name),
        kind: "FINGERLING",
        name: f.name,
        category: f.category,
        description: f.spec,
        spec: f.spec,
        price: f.price,
        unit: "fingerling",
        availability: f.availability,
        availableFrom: f.availableFrom ?? null,
        imageUrl: "/images/fingerlings.png",
        imageAlt: "Young tilapia fingerlings in a basket",
        priceTiers: f.tiers.length ? JSON.stringify(f.tiers) : null,
        position: i,
      },
    });
  }

  for (const [i, m] of MARKET.entries()) {
    await db.product.create({
      data: {
        slug: slugify(m.name),
        kind: "MARKET",
        name: m.name,
        category: m.category,
        description: m.description,
        price: m.price,
        unit: m.unit,
        stockStatus: i === 5 ? "LOW_STOCK" : i === 11 ? "OUT_OF_STOCK" : "IN_STOCK",
        imageUrl: m.image,
        imageAlt: m.alt,
        position: i,
      },
    });
  }

  // Blog posts supplied by ALS (src/content/posts.ts)
  for (const p of POSTS) {
    await db.post.create({
      data: {
        slug: p.slug, title: p.title, excerpt: p.excerpt, body: p.body, coverUrl: p.coverUrl, coverAlt: p.coverAlt,
        category: p.category, tags: p.tags.join(","), author: p.author, seoTitle: p.seoTitle ?? null,
        seoDescription: p.seoDescription ?? null, status: "PUBLISHED", publishAt: new Date(p.publishAt),
      },
    });
  }

  // Demo staff for development and previews only. Replace with real accounts
  // (Supabase Auth) before launch.
  for (const s of [
    { username: "abigail", name: "Abigail Obeng Agyemang", role: "OWNER" },
    { username: "manager", name: "Demo manager", role: "MANAGER" },
    { username: "staff", name: "Demo staff", role: "STAFF" },
  ]) {
    await db.staff.create({ data: { ...s, passwordHash: hashSecret("als2026") } });
  }

  console.log(`Seeded ${FINGERLINGS.length} fingerling sizes, ${MARKET.length} marketplace items, ${POSTS.length} blog post(s) and 3 demo staff logins.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
