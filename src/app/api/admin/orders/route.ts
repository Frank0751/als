import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit, errorResponse, HttpError, requireStaff } from "@/lib/als/auth";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type OrderLine } from "@/lib/als/orders";

export const dynamic = "force-dynamic";

// WhatsApp order requests for the admin portal (CLAUDE.md sections 4 and 6).
// Staff read the saved requests, set a status and keep notes. Nothing is paid
// on the site, so there are no payment, receipt or tracking fields here.

function parseItems(json: string): OrderLine[] {
  try {
    const v = JSON.parse(json) as unknown;
    return Array.isArray(v) ? (v as OrderLine[]) : [];
  } catch {
    return [];
  }
}

// GET: every order request, newest first. Filtering happens in the browser.
export async function GET(req: NextRequest) {
  try {
    await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const rows = await db.order.findMany({ orderBy: { createdAt: "desc" }, take: 1000 });
    return NextResponse.json({
      orders: rows.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        fulfilment: o.fulfilment,
        deliveryLocation: o.deliveryLocation,
        preferredDate: o.preferredDate,
        items: parseItems(o.items),
        total: o.total,
        customerNote: o.customerNote,
        status: o.status,
        staffNotes: o.staffNotes,
        whatsappOpened: o.whatsappOpened,
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      })),
    });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// PATCH { orderNumber, status?, staffNotes? }: change the status or the staff notes
export async function PATCH(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const b = (await req.json()) as { orderNumber?: string; status?: string; staffNotes?: string | null };
    if (!b.orderNumber) throw new HttpError(400, "Missing order reference.");
    const order = await db.order.findUnique({ where: { orderNumber: b.orderNumber.trim().toUpperCase() } });
    if (!order) throw new HttpError(404, "Order request not found.");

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

    await db.order.update({ where: { id: order.id }, data });

    if (data.status !== undefined && data.status !== order.status) {
      await audit(
        staff.name,
        "ORDER_STATUS",
        `${order.orderNumber}: ${ORDER_STATUS_LABEL[order.status] ?? order.status} to ${ORDER_STATUS_LABEL[data.status] ?? data.status}`
      );
    }
    if (data.staffNotes !== undefined && data.staffNotes !== order.staffNotes) {
      await audit(staff.name, "ORDER_NOTES", `${order.orderNumber}: staff notes updated`);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
