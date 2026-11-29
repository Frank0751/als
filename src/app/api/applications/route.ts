import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit, errorResponse, requireStaff, HttpError } from "@/lib/als/auth";
import { verifyTurnstile } from "@/lib/turnstile";
import { applicationReceivedEmail, applicationStatusEmail, sendEmail } from "@/lib/als/email";

export const dynamic = "force-dynamic";

// ALS Academy applications (CLAUDE.md section 5).

const STATUSES = ["RECEIVED", "UNDER_REVIEW", "ACCEPTED_FARM", "ACCEPTED_ONLINE", "WAITLISTED", "NOT_ACCEPTED"];
const FORMATS = ["ON_FARM", "ONLINE", "EITHER"];

function refFor(seq: number): string {
  return `APL-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`;
}

const today = () => new Date().toISOString().slice(0, 10);

// GET /api/applications: public count for the Impact page, or the full list
// for signed-in staff (x-staff-token header).
export async function GET(req: NextRequest) {
  const staffToken = req.headers.get("x-staff-token");
  if (staffToken) {
    try {
      const staff = await requireStaff(staffToken, "STAFF");
      const apps = await db.trainingApplication.findMany({
        orderBy: { createdAt: "desc" },
        include: { session: { select: { id: true, startsOn: true, endsOn: true, location: true } } },
      });
      // Gender and disability answers are sensitive (CLAUDE.md section 9): only
      // the owner role receives them. The Supabase schema adds a trainer role
      // that will also see them; until then other roles get null.
      const seesSensitive = staff.role === "OWNER";
      return NextResponse.json({
        count: apps.length,
        applications: apps.map((a) => ({
          ...a,
          gender: seesSensitive ? a.gender : null,
          disability: seesSensitive ? a.disability : null,
          createdAt: a.createdAt.toISOString(),
        })),
        seesSensitive,
      });
    } catch {
      /* fall through to public count */
    }
  }
  const count = await db.trainingApplication.count();
  return NextResponse.json({ count });
}

// POST /api/applications: the public Apply form
export async function POST(req: NextRequest) {
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
    if (str("website")) throw new HttpError(400, "Submission blocked.");
    if (!(await verifyTurnstile(str("turnstileToken"), req.headers.get("cf-connecting-ip"))))
      throw new HttpError(400, "The spam check did not pass. Please reload the page and try again.");

    const fullName = str("fullName");
    const phone = str("phone");
    const email = str("email") || null;
    const gender = str("gender") || null;
    const ageRange = str("ageRange");
    const region = str("region");
    const town = str("town");
    const experience = str("experience");
    const format = str("format");
    const source = str("source") || null;
    const disability = str("disability") || null;
    const sessionId = str("sessionId") || null;
    const consent = b.consent === true;

    if (fullName.length < 2) throw new HttpError(400, "Please enter your full name.");
    if (phone.replace(/[^0-9]/g, "").length < 9) throw new HttpError(400, "Please enter a phone number we can reach you on, ideally WhatsApp.");
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, "That email address does not look right. You can leave it empty.");
    if (!ageRange) throw new HttpError(400, "Please choose your age range.");
    if (!region) throw new HttpError(400, "Please choose your region.");
    if (!town) throw new HttpError(400, "Please enter your town or community.");
    if (!experience) throw new HttpError(400, "Please choose your fish farming experience.");
    if (!FORMATS.includes(format)) throw new HttpError(400, "Please choose how you would like to learn.");
    if (!consent) throw new HttpError(400, "Please tick the consent box so ALS may keep and review your application.");

    if (sessionId) {
      if (format === "ONLINE") throw new HttpError(400, "A farm date only applies to on-farm training.");
      const s = await db.farmSession.findUnique({ where: { id: sessionId }, include: { _count: { select: { applications: { where: { status: { not: "NOT_ACCEPTED" } } } } } } });
      if (!s || !s.isOpen || s.startsOn < today()) throw new HttpError(400, "That farm date is no longer open. Please choose another.");
      if (s._count.applications >= s.seats) throw new HttpError(400, "That farm date is full. Please choose another, or leave the date open.");
    }

    const seq = (await db.trainingApplication.count()) + 1;
    const app = await db.trainingApplication.create({
      data: { ref: refFor(seq), fullName, phone, email, gender, ageRange, region, town, experience, format, source, disability, consent, sessionId },
    });

    let emailed = false;
    if (email) {
      const m = applicationReceivedEmail(fullName.split(" ")[0], app.ref);
      emailed = (await sendEmail({ to: email, ...m, kind: "APPLICATION" })).sent;
    }
    return NextResponse.json({ ok: true, ref: app.ref, emailed });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}

// PATCH /api/applications: staff change a status or note, and may notify the applicant by email
export async function PATCH(req: NextRequest) {
  try {
    const staff = await requireStaff(req.headers.get("x-staff-token"), "STAFF");
    const body = (await req.json()) as { id?: string; status?: string; notes?: string; notify?: boolean };
    if (!body.id) throw new HttpError(400, "Missing application id.");
    if (body.status && !STATUSES.includes(body.status)) throw new HttpError(400, "Unknown status.");
    const data: { status?: string; notes?: string } = {};
    if (body.status) data.status = body.status;
    if (typeof body.notes === "string") data.notes = body.notes;
    const app = await db.trainingApplication.update({ where: { id: body.id }, data });
    if (body.status) await audit(staff.name, "APPLICATION_STATUS", `${app.ref} to ${body.status}`);

    let emailed: boolean | null = null;
    if (body.status && body.notify) {
      if (!app.email) emailed = false;
      else {
        const m = applicationStatusEmail(app.fullName.split(" ")[0], app.ref, body.status);
        emailed = (await sendEmail({ to: app.email, ...m, kind: "APPLICATION_STATUS" })).sent;
      }
    }
    return NextResponse.json({ ok: true, emailed });
  } catch (e) {
    return NextResponse.json(errorResponse(e), { status: errorResponse(e).status });
  }
}
