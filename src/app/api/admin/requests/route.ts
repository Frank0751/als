import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit, errorResponse, HttpError, requireStaff } from "@/lib/als/auth";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/als/orders";

export const dynamic = "force-dynamic";

// "Notify me" requests (a customer asks to hear when a fingerling size or item
// can be booked again) and quote requests, for the admin portal.

// GET: both lists, newest first
export async function GET(req: NextRequest) {
  try {
    await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const [notify, quotes] = await Promise.all([
      db.notifyRequest.findMany({
        orderBy: { createdAt: "desc" },
        take: 1000,
        include: { product: { select: { name: true, kind: true } } },
      }),
      db.quoteRequest.findMany({ orderBy: { createdAt: "desc" }, take: 1000 }),
    ]);
    return NextResponse.json({
      notify: notify.map((n) => ({
        id: n.id,
        productId: n.productId,
        product: n.product,
        name: n.name,
        phone: n.phone,
        notifiedAt: n.notifiedAt ? n.notifiedAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      })),
      quotes: quotes.map((q) => ({ ...q, createdAt: q.createdAt.toISOString() })),
    });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

type Body =
  | { type: "notify"; id?: string; notified?: boolean }
  | { type: "quote"; id?: string; status?: string; staffNotes?: string | null };

// PATCH { type: "notify", id, notified } or { type: "quote", id, status?, staffNotes? }
export async function PATCH(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const b = (await req.json()) as Body;
    if (!b.id) throw new HttpError(400, "Missing request id.");

    if (b.type === "notify") {
      if (typeof b.notified !== "boolean") throw new HttpError(400, "Say whether the customer has been told.");
      const n = await db.notifyRequest.findUnique({ where: { id: b.id }, include: { product: { select: { name: true } } } });
      if (!n) throw new HttpError(404, "Request not found.");
      await db.notifyRequest.update({ where: { id: n.id }, data: { notifiedAt: b.notified ? new Date() : null } });
      await audit(staff.name, "NOTIFY_MARK", `${n.name} (${n.product.name}): ${b.notified ? "told" : "not told yet"}`);
      return NextResponse.json({ ok: true });
    }

    if (b.type === "quote") {
      const q = await db.quoteRequest.findUnique({ where: { id: b.id } });
      if (!q) throw new HttpError(404, "Quote request not found.");
      const data: { status?: string; staffNotes?: string | null } = {};
      if (b.status !== undefined) {
        if (!(ORDER_STATUSES as readonly string[]).includes(b.status)) throw new HttpError(400, "Choose a valid status.");
        data.status = b.status;
      }
      if (b.staffNotes !== undefined) {
        const notes = (b.staffNotes ?? "").trim();
        if (notes.length > 4000) throw new HttpError(400, "Staff notes are too long (4,000 characters at most).");
        data.staffNotes = notes || null;
      }
      if (Object.keys(data).length === 0) throw new HttpError(400, "Nothing to change.");
      await db.quoteRequest.update({ where: { id: q.id }, data });
      if (data.status !== undefined && data.status !== q.status) {
        await audit(
          staff.name,
          "QUOTE_STATUS",
          `${q.name}${q.org ? ` (${q.org})` : ""}: ${ORDER_STATUS_LABEL[q.status] ?? q.status} to ${ORDER_STATUS_LABEL[data.status] ?? data.status}`
        );
      }
      if (data.staffNotes !== undefined && data.staffNotes !== q.staffNotes) {
        await audit(staff.name, "QUOTE_NOTES", `${q.name}: staff notes updated`);
      }
      return NextResponse.json({ ok: true });
    }

    throw new HttpError(400, "Unknown request type.");
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
