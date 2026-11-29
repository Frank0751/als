import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit, errorResponse, HttpError, requireStaff } from "@/lib/als/auth";

export const dynamic = "force-dynamic";

// On-farm training sessions for the admin portal (CLAUDE.md sections 5 and 6):
// date, location, seats, and who has chosen each date. Training is free, so
// there are no fees or bookings here.

const ISO = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

type Body = {
  id?: string;
  startsOn?: string;
  endsOn?: string | null;
  location?: string;
  seats?: number;
  notes?: string | null;
  isOpen?: boolean;
};

function validate(b: Body, partial: boolean) {
  const data: Record<string, unknown> = {};
  if (!partial || b.startsOn !== undefined) {
    if (!ISO.test(b.startsOn ?? "")) throw new HttpError(400, "Choose the first day of the session.");
    data.startsOn = b.startsOn;
  }
  if (b.endsOn !== undefined) {
    if (b.endsOn && !ISO.test(b.endsOn)) throw new HttpError(400, "The last day is not a valid date.");
    data.endsOn = b.endsOn || null;
  }
  if (!partial || b.location !== undefined) {
    if (!b.location?.trim()) throw new HttpError(400, "Enter where the session takes place.");
    data.location = b.location.trim();
  }
  if (!partial || b.seats !== undefined) {
    const seats = Math.floor(Number(b.seats));
    if (!Number.isFinite(seats) || seats < 1) throw new HttpError(400, "Seats must be 1 or more.");
    data.seats = seats;
  }
  if (b.notes !== undefined) data.notes = b.notes?.trim() || null;
  if (b.isOpen !== undefined) data.isOpen = Boolean(b.isOpen);
  const start = (data.startsOn as string | undefined) ?? b.startsOn;
  const end = data.endsOn as string | null | undefined;
  if (start && end && end < start) throw new HttpError(400, "The last day cannot be before the first day.");
  return data;
}

// GET: every session, newest first, with the applicants who chose it
export async function GET(req: NextRequest) {
  try {
    await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const sessions = await db.farmSession.findMany({
      orderBy: { startsOn: "desc" },
      include: {
        applications: {
          orderBy: { createdAt: "asc" },
          select: { id: true, ref: true, fullName: true, phone: true, email: true, status: true, region: true, town: true },
        },
      },
    });
    return NextResponse.json({
      sessions: sessions.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() })),
    });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// POST: open a new date
export async function POST(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const data = validate((await req.json()) as Body, false);
    const s = await db.farmSession.create({ data: data as never });
    await audit(staff.name, "SESSION_ADD", `${s.startsOn} at ${s.location} (${s.seats} seats)`);
    return NextResponse.json({ ok: true, id: s.id });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// PATCH: change a date, seats, location, notes, or open/close it
export async function PATCH(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const b = (await req.json()) as Body;
    if (!b.id) throw new HttpError(400, "Missing session id.");
    const data = validate(b, true);
    const s = await db.farmSession.update({ where: { id: b.id }, data });
    await audit(staff.name, "SESSION_EDIT", `${s.startsOn} at ${s.location}${b.isOpen === false ? " (closed)" : ""}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// DELETE ?id=...: remove a date. Applicants who chose it keep their application, with no date.
export async function DELETE(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "MANAGER");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) throw new HttpError(400, "Missing session id.");
    const s = await db.farmSession.delete({ where: { id } });
    await audit(staff.name, "SESSION_DELETE", `${s.startsOn} at ${s.location}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
