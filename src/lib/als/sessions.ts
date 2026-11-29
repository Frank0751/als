// Open on-farm training dates with seats left. Counts only: never who applied.
// "Not accepted" applicants do not hold a place (same rule as the Supabase schema).

import { db } from "@/lib/db";

export type OpenSession = {
  id: string;
  startsOn: string;
  endsOn: string | null;
  location: string;
  seats: number;
  taken: number;
  full: boolean;
};

export async function getOpenSessions(): Promise<OpenSession[]> {
  const today = new Date().toISOString().slice(0, 10);
  const rows = await db.farmSession.findMany({
    where: { isOpen: true, startsOn: { gte: today } },
    orderBy: { startsOn: "asc" },
    include: { _count: { select: { applications: { where: { status: { not: "NOT_ACCEPTED" } } } } } },
  });
  return rows.map((s) => ({
    id: s.id,
    startsOn: s.startsOn,
    endsOn: s.endsOn,
    location: s.location,
    seats: s.seats,
    taken: s._count.applications,
    full: s._count.applications >= s.seats,
  }));
}

/** "Tue 12 Jan 2027" or "Tue 12 to Thu 14 Jan 2027" */
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`);
  return { wd: WEEKDAYS[d.getUTCDay()], day: d.getUTCDate(), mon: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear() };
}

export function sessionDates(startsOn: string, endsOn: string | null): string {
  const a = parts(startsOn);
  if (!endsOn || endsOn === startsOn) return `${a.wd} ${a.day} ${a.mon} ${a.year}`;
  const b = parts(endsOn);
  const start = a.year !== b.year ? `${a.wd} ${a.day} ${a.mon} ${a.year}` : a.mon !== b.mon ? `${a.wd} ${a.day} ${a.mon}` : `${a.wd} ${a.day}`;
  return `${start} to ${b.wd} ${b.day} ${b.mon} ${b.year}`;
}
