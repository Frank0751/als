// Server-side product queries for the public pages.

import { db } from "@/lib/db";
import type { PriceTier, ProductDTO } from "./types";

type Row = Awaited<ReturnType<typeof db.product.findFirst>>;

export function toProductDTO(p: NonNullable<Row>): ProductDTO {
  let priceTiers: PriceTier[] | null = null;
  if (p.priceTiers) {
    try {
      priceTiers = JSON.parse(p.priceTiers) as PriceTier[];
    } catch {
      priceTiers = null;
    }
  }
  return {
    id: p.id,
    slug: p.slug,
    kind: p.kind as ProductDTO["kind"],
    name: p.name,
    category: p.category,
    description: p.description,
    spec: p.spec,
    price: p.price,
    unit: p.unit,
    stockStatus: p.stockStatus,
    availability: p.availability,
    availableFrom: p.availableFrom,
    availabilityNote: p.availabilityNote,
    imageUrl: p.imageUrl,
    imageAlt: p.imageAlt,
    priceTiers,
  };
}

export async function getMarketProducts(): Promise<ProductDTO[]> {
  const rows = await db.product.findMany({
    where: { kind: "MARKET", active: true },
    orderBy: [{ category: "asc" }, { position: "asc" }, { name: "asc" }],
  });
  return rows.map(toProductDTO);
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const p = await db.product.findFirst({ where: { slug, active: true } });
  return p ? toProductDTO(p) : null;
}

export async function getFingerlings(): Promise<ProductDTO[]> {
  const rows = await db.product.findMany({ where: { kind: "FINGERLING", active: true }, orderBy: [{ position: "asc" }, { price: "asc" }] });
  return rows.map(toProductDTO);
}

export const STOCK_LABEL: Record<string, string> = {
  IN_STOCK: "In stock",
  LOW_STOCK: "Low stock",
  OUT_OF_STOCK: "Out of stock",
};

export const AVAILABILITY_LABEL: Record<string, string> = {
  AVAILABLE: "Available",
  LIMITED: "Limited",
  FULLY_BOOKED: "Fully booked",
  NEXT_CYCLE: "Taking requests for next cycle",
};

export const slugifyCategory = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
