// Formatting + pricing helpers for the ALS platform

import type { PriceTier } from "./types";

export function ghs(n: number): string {
  return `GHS ${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** "Sun 29 Nov 2026, 3:05 PM" in the viewer's time zone (admin screens). */
export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "Not recorded";
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(",", "");
  const time = d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  return `${date}, ${time}`;
}

export function unitPriceFor(tiers: PriceTier[] | null | undefined, base: number, qty: number): number {
  if (!tiers || tiers.length === 0) return base;
  let price = base;
  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
  for (const t of sorted) {
    if (qty >= t.minQty) price = t.price;
  }
  return price;
}
