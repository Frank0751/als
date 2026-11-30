// Shared by the public request flow and the admin order screens.
// Order requests go to ALS on WhatsApp; nothing is paid on the site
// (CLAUDE.md section 4).

export const ORDER_STATUSES = ["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export type OrderLine = {
  kind: "FINGERLING" | "MARKET";
  refId: string;
  name: string;
  variant: string;
  qty: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
};

export type OrderRequest = {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfilment: "PICKUP" | "DELIVERY";
  deliveryLocation: string | null;
  preferredDate: string | null;
  items: OrderLine[];
  total: number;
  customerNote: string | null;
};

export const ghsText = (n: number) =>
  `GHS ${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function dateText(iso: string | null): string {
  if (!iso) return "any date";
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(",", "");
}

/** "5,000 fingerlings", "2 pairs", "1 bag", and plain "3" for items sold each. */
export function qtyText(qty: number, unit: string): string {
  const n = qty.toLocaleString("en-GB");
  if (unit === "each") return n;
  return `${n} ${qty === 1 || unit.endsWith("s") ? unit : `${unit}s`}`;
}

/** The pre-filled WhatsApp message: reference, each line, total, pickup or delivery, date, name and phone. */
export function orderMessage(o: OrderRequest): string {
  const lines = [
    "Hello Aquatic Link Solutions, here is my order request.",
    "",
    `Reference: ${o.orderNumber}`,
    "",
    ...o.items.map(
      (i, n) =>
        `${n + 1}. ${i.name}${i.variant ? ` (${i.variant})` : ""}: ${qtyText(i.qty, i.unit)} at ${ghsText(i.unitPrice)}${i.unit === "each" ? " each" : ""} = ${ghsText(i.lineTotal)}`
    ),
    "",
    `Total: ${ghsText(o.total)}`,
    o.fulfilment === "PICKUP" ? "Farm pickup at Akuse" : `Delivery to ${o.deliveryLocation ?? "location to agree"}`,
    `Preferred date: ${dateText(o.preferredDate)}`,
    ...(o.customerNote ? [`Note: ${o.customerNote}`] : []),
    "",
    `Name: ${o.customerName}`,
    `Phone: ${o.customerPhone}`,
  ];
  return lines.join("\n");
}

/** wa.me needs international digits: a Ghanaian 0XXXXXXXXX becomes 233XXXXXXXXX. */
export function waDigits(phone: string): string {
  const d = phone.replace(/[^0-9]/g, "");
  return d.length === 10 && d.startsWith("0") ? `233${d.slice(1)}` : d;
}
