import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, HttpError } from "@/lib/als/auth";
import { verifyTurnstile } from "@/lib/turnstile";
import type { OrderLine, OrderRequest } from "@/lib/als/orders";

export const dynamic = "force-dynamic";

// Public order requests (CLAUDE.md section 4). The request is saved the moment
// the customer presses the button, with prices taken from the database, not
// from the browser. Nothing is paid here.

const ISO = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const digits = (p: string) => p.replace(/[^0-9]/g, "");

async function nextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `ALS-${year}-`;
  const last = await db.order.findFirst({ where: { orderNumber: { startsWith: prefix } }, orderBy: { orderNumber: "desc" } });
  const n = last ? Number(last.orderNumber.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(n).padStart(5, "0")}`;
}

function toDTO(o: {
  orderNumber: string; customerName: string; customerPhone: string; fulfilment: string;
  deliveryLocation: string | null; preferredDate: string | null; items: string; total: number;
  customerNote: string | null; status: string; whatsappOpened: boolean; createdAt: Date;
}) {
  return {
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    fulfilment: o.fulfilment as OrderRequest["fulfilment"],
    deliveryLocation: o.deliveryLocation,
    preferredDate: o.preferredDate,
    items: JSON.parse(o.items) as OrderLine[],
    total: o.total,
    customerNote: o.customerNote,
    status: o.status,
    whatsappOpened: o.whatsappOpened,
    createdAt: o.createdAt.toISOString(),
  };
}

// POST: save a new order request
export async function POST(req: NextRequest) {
  try {
    const b = (await req.json()) as {
      customerName?: string; customerPhone?: string; fulfilment?: string; deliveryLocation?: string;
      preferredDate?: string; customerNote?: string; items?: { refId?: string; qty?: number; variant?: string }[];
      website?: string; turnstileToken?: string;
    };
    if (b.website) throw new HttpError(400, "Submission blocked.");
    if (!(await verifyTurnstile(b.turnstileToken, req.headers.get("cf-connecting-ip"))))
      throw new HttpError(400, "The spam check did not pass. Please reload the page and try again.");

    const customerName = b.customerName?.trim() ?? "";
    const customerPhone = b.customerPhone?.trim() ?? "";
    if (customerName.length < 2) throw new HttpError(400, "Please enter your name.");
    if (digits(customerPhone).length < 9) throw new HttpError(400, "Please enter a phone number ALS can call or WhatsApp.");
    const fulfilment = b.fulfilment === "DELIVERY" ? "DELIVERY" : "PICKUP";
    const deliveryLocation = fulfilment === "DELIVERY" ? b.deliveryLocation?.trim() || "" : null;
    if (fulfilment === "DELIVERY" && !deliveryLocation) throw new HttpError(400, "Please tell us where the order should be delivered.");
    const preferredDate = b.preferredDate?.trim() || null;
    if (preferredDate && (!ISO.test(preferredDate) || preferredDate < new Date().toISOString().slice(0, 10)))
      throw new HttpError(400, "Please choose a date from today onwards, or leave it empty.");

    const wanted = (b.items ?? []).filter((i) => i.refId && Number(i.qty) > 0);
    if (wanted.length === 0) throw new HttpError(400, "Your request list is empty.");
    if (wanted.length > 50) throw new HttpError(400, "That is too many lines for one request. Please send a quote request instead.");

    const products = await db.product.findMany({ where: { id: { in: wanted.map((i) => i.refId!) }, active: true } });
    const lines: OrderLine[] = wanted.map((i) => {
      const p = products.find((x) => x.id === i.refId);
      if (!p) throw new HttpError(400, "One of the items is no longer available. Please remove it and try again.");
      const qty = Math.floor(Number(i.qty));
      if (qty > 10_000_000) throw new HttpError(400, "Please send a quote request for a quantity that large.");
      let unitPrice = p.price;
      if (p.kind === "FINGERLING" && p.priceTiers) {
        try {
          const tiers = JSON.parse(p.priceTiers) as { minQty: number; price: number }[];
          for (const t of tiers.sort((a, c) => a.minQty - c.minQty)) if (qty >= t.minQty) unitPrice = t.price;
        } catch {
          /* bad tier JSON: use the base price */
        }
      }
      if (p.kind === "FINGERLING" && p.availability === "FULLY_BOOKED")
        throw new HttpError(400, `${p.name} is fully booked. Remove it, or ask to be told when the next batch is ready.`);
      const variant = p.kind === "FINGERLING" && p.availability === "NEXT_CYCLE" ? "next production cycle" : (i.variant ?? "").slice(0, 80);
      return {
        kind: p.kind as OrderLine["kind"],
        refId: p.id,
        name: p.name,
        variant,
        qty,
        unit: p.unit,
        unitPrice,
        lineTotal: Math.round(qty * unitPrice * 100) / 100,
      };
    });
    const total = Math.round(lines.reduce((s, l) => s + l.lineTotal, 0) * 100) / 100;

    let order;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = await db.order.create({
          data: {
            orderNumber: await nextOrderNumber(),
            customerName,
            customerPhone,
            fulfilment,
            deliveryLocation,
            preferredDate,
            items: JSON.stringify(lines),
            total,
            customerNote: b.customerNote?.trim().slice(0, 1000) || null,
          },
        });
        break;
      } catch (e) {
        if (attempt === 2) throw e; // reference taken by a request saved at the same moment: try the next number
      }
    }
    return NextResponse.json({ ok: true, order: toDTO(order!) });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// GET ?number=&phone=: the customer's own request, for the "request saved" screen.
// The phone must match, so a reference alone reveals nothing.
export async function GET(req: NextRequest) {
  try {
    const number = req.nextUrl.searchParams.get("number") ?? "";
    const phone = req.nextUrl.searchParams.get("phone") ?? "";
    const o = await db.order.findUnique({ where: { orderNumber: number } });
    if (!o || digits(o.customerPhone).slice(-9) !== digits(phone).slice(-9))
      throw new HttpError(404, "We could not find that request with that phone number.");
    return NextResponse.json({ order: toDTO(o) });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// PATCH { orderNumber, phone }: record that the customer opened WhatsApp
export async function PATCH(req: NextRequest) {
  try {
    const b = (await req.json()) as { orderNumber?: string; phone?: string };
    const o = await db.order.findUnique({ where: { orderNumber: b.orderNumber ?? "" } });
    if (!o || digits(o.customerPhone).slice(-9) !== digits(b.phone ?? "").slice(-9)) throw new HttpError(404, "Request not found.");
    await db.order.update({ where: { orderNumber: o.orderNumber }, data: { whatsappOpened: true } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
