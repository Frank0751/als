"use client";

// ALS Academy applications: review free-training applications, change status,
// keep staff notes, message the applicant on WhatsApp, export the filtered list.

import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useStaff } from "@/lib/als/store";
import { api } from "@/lib/als/api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

export type ApplicationSession = { id: string; startsOn: string; endsOn: string | null; location: string };

export type ApplicationDTO = {
  id: string; ref: string; fullName: string; phone: string; email: string | null;
  gender: string | null; ageRange: string; region: string; town: string; experience: string;
  format: string; source: string | null; disability: string | null; consent: boolean;
  status: string; notes: string | null; sessionId: string | null;
  session: ApplicationSession | null; createdAt: string;
};

export const APPLICATION_STATUSES: { value: string; label: string }[] = [
  { value: "RECEIVED", label: "Received" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "ACCEPTED_FARM", label: "Accepted (on-farm)" },
  { value: "ACCEPTED_ONLINE", label: "Accepted (online)" },
  { value: "WAITLISTED", label: "Waitlisted" },
  { value: "NOT_ACCEPTED", label: "Not accepted" },
];

export function applicationStatusLabel(s: string): string {
  return APPLICATION_STATUSES.find((x) => x.value === s)?.label ?? s;
}

const STATUS_SENTENCE: Record<string, string> = {
  RECEIVED: "We have your application.",
  UNDER_REVIEW: "We are reviewing your application.",
  ACCEPTED_FARM: "You have a place in on-farm training at our farm in Akuse.",
  ACCEPTED_ONLINE: "You have a place in online training. We will send you a sign-in link.",
  WAITLISTED: "You are on our waiting list and we will contact you when a place opens.",
  NOT_ACCEPTED: "We cannot offer you a place this time, but you are welcome to apply again.",
};

const FORMAT_LABEL: Record<string, string> = {
  ON_FARM: "On-farm",
  ONLINE: "Online videos",
  EITHER: "Either",
};

export function formatLabel(f: string): string {
  return FORMAT_LABEL[f] ?? f;
}

/** "Sat, 6 Dec 2026" from an ISO date or timestamp, read as a calendar day. */
export function fmtDay(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function fmtRange(startsOn: string, endsOn: string | null): string {
  return endsOn && endsOn !== startsOn ? `${fmtDay(startsOn)} to ${fmtDay(endsOn)}` : fmtDay(startsOn);
}

/** Phone digits for wa.me: a local 0XXXXXXXXX number becomes 233XXXXXXXXX. */
export function waDigits(phone: string): string {
  const digits = (phone || "").replace(/[^0-9]/g, "");
  return digits.length === 10 && digits.startsWith("0") ? `233${digits.slice(1)}` : digits;
}

function waHref(a: ApplicationDTO): string {
  const first = a.fullName.trim().split(/\s+/)[0] || a.fullName;
  const text = `Hello ${first}, this is Aquatic Link Solutions about your ALS Academy application ${a.ref}. ${STATUS_SENTENCE[a.status] ?? ""}`.trim();
  return `https://wa.me/${waDigits(a.phone)}?text=${encodeURIComponent(text)}`;
}

function localISODate(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// ---------- CSV export ----------

function csvCell(v: string): string {
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

function exportCsv(rows: ApplicationDTO[], sensitive: boolean) {
  const head = ["ref", "name", "phone", "email", "age", "region", "town", "experience", "format", "preferred date", "location", "source", "status", "applied"];
  if (sensitive) head.push("gender", "access_needs");
  const body = rows.map((a) => {
    const cells = [
      a.ref, a.fullName, a.phone, a.email ?? "", a.ageRange, a.region, a.town, a.experience,
      formatLabel(a.format),
      a.session ? (a.session.endsOn ? `${a.session.startsOn} to ${a.session.endsOn}` : a.session.startsOn) : "",
      a.session?.location ?? "",
      a.source ?? "",
      applicationStatusLabel(a.status),
      a.createdAt.slice(0, 10),
    ];
    if (sensitive) cells.push(a.gender ?? "", a.disability ?? "");
    return cells;
  });
  const text = "﻿" + [head, ...body].map((r) => r.map((c) => csvCell(String(c))).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `als-academy-applications-${localISODate()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- shared bits ----------

const TRIGGER = "h-11 w-full rounded bg-paper data-[size=default]:h-11";
const FIELD = "h-11 rounded bg-paper";
// Written out in full so Tailwind sees the class at build time.
const ROW_COLS = "md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto]";

function FilterSelect({ id, label, value, onChange, allLabel, options }: {
  id: string; label: string; value: string; onChange: (v: string) => void; allLabel: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className={TRIGGER}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">{allLabel}</SelectItem>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-ink-muted">{term}</dt>
      <dd className="mt-0.5 break-words text-sm text-ink">{children}</dd>
    </div>
  );
}

// ---------- expanded row ----------

function ApplicationDetail({ a, sensitive, token, onSaved }: {
  a: ApplicationDTO; sensitive: boolean; token: string | null;
  onSaved: (patch: Partial<ApplicationDTO>) => void;
}) {
  const uid = useId();
  const [status, setStatus] = useState(a.status);
  const [notify, setNotify] = useState(Boolean(a.email));
  const [notes, setNotes] = useState(a.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [noteState, setNoteState] = useState<"" | "saving" | "saved" | "failed">("");
  const changed = status !== a.status;

  async function saveStatus() {
    if (!changed) return;
    setSaving(true);
    const sendEmail = notify && Boolean(a.email);
    try {
      const res = await api<{ ok: boolean; emailed: boolean | null }>("/api/applications", {
        method: "PATCH", token, body: { id: a.id, status, notify: sendEmail },
      });
      onSaved({ status });
      if (!sendEmail) {
        toast({ title: "Status saved.", description: `${a.ref} is now ${applicationStatusLabel(status)}.` });
      } else if (res.emailed) {
        toast({ title: "Status saved. Email sent.", description: `${a.fullName} has been emailed at ${a.email}.` });
      } else {
        toast({ title: "Status saved. No email sent: the email service is not set up yet.", description: "Send the update on WhatsApp instead." });
      }
    } catch (e) {
      toast({ title: "Status not saved", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function saveNotes() {
    if (notes === (a.notes ?? "")) return;
    setNoteState("saving");
    try {
      await api("/api/applications", { method: "PATCH", token, body: { id: a.id, notes } });
      onSaved({ notes: notes || null });
      setNoteState("saved");
    } catch (e) {
      setNoteState("failed");
      toast({ title: "Note not saved", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    }
  }

  const first = a.fullName.trim().split(/\s+/)[0] || a.fullName;

  return (
    <div id={`app-panel-${a.id}`} className="border-t border-line bg-paper px-4 py-5 sm:px-5">
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail term="Phone"><a className="tnum text-sea underline underline-offset-2" href={`tel:${a.phone.replace(/\s+/g, "")}`}>{a.phone}</a></Detail>
        <Detail term="Email">{a.email ? <a className="text-sea underline underline-offset-2" href={`mailto:${a.email}`}>{a.email}</a> : "Not given"}</Detail>
        <Detail term="Age range">{a.ageRange}</Detail>
        <Detail term="Fish farming experience">{a.experience}</Detail>
        <Detail term="Preferred format">{formatLabel(a.format)}</Detail>
        <Detail term="Preferred farm date">{a.session ? `${fmtRange(a.session.startsOn, a.session.endsOn)}, ${a.session.location}` : "None chosen"}</Detail>
        <Detail term="How they heard about ALS">{a.source ?? "Not given"}</Detail>
      </dl>

      {sensitive && (
        <div className="mt-5 border-l-2 border-sea pl-4">
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <Detail term="Gender">{a.gender ?? "Not given"}</Detail>
            <Detail term="Access needs">{a.disability ?? "Not shared"}</Detail>
          </dl>
          <p className="mt-2 text-xs text-ink-muted">Voluntary answers, visible only to the owner (and the trainer role once added).</p>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`${uid}-status`}>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id={`${uid}-status`} className={TRIGGER}><SelectValue /></SelectTrigger>
              <SelectContent>
                {APPLICATION_STATUSES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <div className="flex min-h-11 items-center gap-3">
              <Checkbox
                id={`${uid}-notify`}
                checked={notify && Boolean(a.email)}
                onCheckedChange={(v) => setNotify(v === true)}
                disabled={!a.email}
                aria-describedby={!a.email ? `${uid}-notify-why` : undefined}
                className="size-5"
              />
              <Label htmlFor={`${uid}-notify`} className={a.email ? "cursor-pointer" : "text-ink-muted"}>Email the applicant about this change</Label>
            </div>
            {!a.email && (
              <p id={`${uid}-notify-why`} className="text-xs text-ink-muted">No email address was given, so no email can be sent. Use WhatsApp instead.</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button className="min-h-11 rounded bg-volta px-5 text-paper hover:bg-volta/90" onClick={() => void saveStatus()} disabled={!changed || saving}>
              {saving ? "Saving" : "Save status"}
            </Button>
            {changed && !saving && (
              <button type="button" className="min-h-11 px-2 text-sm text-ink-muted underline underline-offset-2" onClick={() => setStatus(a.status)}>
                Undo change
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${uid}-notes`}>Staff notes</Label>
          <Textarea
            id={`${uid}-notes`}
            rows={4}
            className="rounded bg-white"
            value={notes}
            onChange={(e) => { setNotes(e.target.value); setNoteState(""); }}
            onBlur={() => void saveNotes()}
            aria-describedby={`${uid}-notes-hint`}
          />
          <p id={`${uid}-notes-hint`} className="text-xs text-ink-muted" aria-live="polite">
            {noteState === "saving" ? "Saving note" : noteState === "saved" ? "Note saved" : noteState === "failed" ? "Note not saved. Click outside the box to try again." : "Visible to ALS staff only. Saves when you leave the box."}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <a
          href={waHref(a)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center rounded border border-volta px-4 text-sm font-semibold text-volta hover:bg-volta hover:text-paper"
        >
          Message {first} on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
        <p className="text-xs text-ink-muted">The message mentions the saved status: {applicationStatusLabel(a.status)}.</p>
      </div>
    </div>
  );
}

// ---------- tab ----------

type Loaded = { applications: ApplicationDTO[]; seesSensitive: boolean };

export default function ApplicationsTab() {
  const token = useStaff((s) => s.token);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("ALL");
  const [regionF, setRegionF] = useState("ALL");
  const [formatF, setFormatF] = useState("ALL");
  const [genderF, setGenderF] = useState("ALL");
  const [accessF, setAccessF] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await api<Loaded & { count: number }>("/api/applications", { token });
      setData({ applications: d.applications, seesSensitive: Boolean(d.seesSensitive) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load applications.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const apps = useMemo(() => data?.applications ?? [], [data]);
  const sensitive = Boolean(data?.seesSensitive);

  const regions = useMemo(() => Array.from(new Set(apps.map((a) => a.region))).sort().map((r) => ({ value: r, label: r })), [apps]);
  const formats = useMemo(() => {
    const seen = new Set(["ON_FARM", "ONLINE", "EITHER", ...apps.map((a) => a.format)]);
    return Array.from(seen).map((f) => ({ value: f, label: formatLabel(f) }));
  }, [apps]);
  const genders = useMemo(() => Array.from(new Set(apps.map((a) => a.gender).filter((g): g is string => Boolean(g)))).sort().map((g) => ({ value: g, label: g })), [apps]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return apps.filter((a) =>
      (statusF === "ALL" || a.status === statusF) &&
      (regionF === "ALL" || a.region === regionF) &&
      (formatF === "ALL" || a.format === formatF) &&
      (!sensitive || genderF === "ALL" || a.gender === genderF) &&
      (!sensitive || accessF === "ALL" || (accessF === "SHARED" ? a.disability !== null : a.disability === null)) &&
      (!term || [a.fullName, a.ref, a.phone, a.town].some((v) => v.toLowerCase().includes(term)))
    );
  }, [apps, q, statusF, regionF, formatF, genderF, accessF, sensitive]);

  const filtersOn = q !== "" || [statusF, regionF, formatF, genderF, accessF].some((v) => v !== "ALL");
  function clearFilters() {
    setQ(""); setStatusF("ALL"); setRegionF("ALL"); setFormatF("ALL"); setGenderF("ALL"); setAccessF("ALL");
  }

  function patchLocal(id: string, patch: Partial<ApplicationDTO>) {
    setData((d) => d && { ...d, applications: d.applications.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  }

  const heading = (
    <div className="mb-6">
      <h2 className="text-2xl text-volta">Training applications</h2>
      <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-muted">Applications for free ALS Academy training, sent from the Apply to Train form.</p>
    </div>
  );

  if (loading && !data) {
    return (
      <div>
        {heading}
        <div role="status" className="space-y-px border border-line bg-line">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse bg-paper" aria-hidden="true" />)}
          <span className="sr-only">Loading applications</span>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div>
        {heading}
        <div role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-4">
          <p className="text-sm font-semibold text-red-800">Could not load applications.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <Button variant="outline" className="mt-3 min-h-11 rounded" onClick={() => void load()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {heading}

      {apps.length === 0 ? (
        <div className="border border-line bg-paper px-5 py-10">
          <p className="mx-auto max-w-md text-center text-sm text-ink">No applications yet. They appear here as soon as someone registers on the website.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 border-b border-line pb-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <Label htmlFor="app-search">Search by name, reference, phone or town</Label>
              <Input id="app-search" type="search" className={FIELD} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <FilterSelect id="app-f-status" label="Status" value={statusF} onChange={setStatusF} allLabel="All statuses" options={APPLICATION_STATUSES} />
            <FilterSelect id="app-f-region" label="Region" value={regionF} onChange={setRegionF} allLabel="All regions" options={regions} />
            <FilterSelect id="app-f-format" label="Format" value={formatF} onChange={setFormatF} allLabel="All formats" options={formats} />
            {sensitive && (
              <>
                <FilterSelect id="app-f-gender" label="Gender" value={genderF} onChange={setGenderF} allLabel="All genders" options={genders} />
                <FilterSelect id="app-f-access" label="Access needs" value={accessF} onChange={setAccessF} allLabel="Everyone"
                  options={[{ value: "SHARED", label: "Access needs shared" }, { value: "NONE", label: "Nothing shared" }]} />
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p className="tnum text-sm text-ink" aria-live="polite">Showing {filtered.length} of {apps.length}</p>
            <div className="flex flex-wrap gap-2">
              {filtersOn && <Button variant="ghost" className="min-h-11 rounded" onClick={clearFilters}>Clear filters</Button>}
              <Button variant="outline" className="min-h-11 rounded border-line" onClick={() => exportCsv(filtered, sensitive)} disabled={filtered.length === 0}>
                Export CSV ({filtered.length})
              </Button>
              <Button variant="ghost" className="min-h-11 rounded" onClick={() => void load()} disabled={loading}>
                {loading ? "Refreshing" : "Refresh"}
              </Button>
            </div>
          </div>
          {error && <p role="alert" className="mb-3 text-sm text-red-800">Refresh failed: {error}</p>}

          {filtered.length === 0 ? (
            <div className="border border-line bg-paper px-5 py-10">
              <p className="mx-auto max-w-md text-center text-sm text-ink">No applications match these filters.</p>
              <div className="mt-3 flex justify-center">
                <Button variant="outline" className="min-h-11 rounded" onClick={clearFilters}>Clear filters</Button>
              </div>
            </div>
          ) : (
            <>
            <div aria-hidden="true" className={`hidden gap-x-4 border border-b-0 border-line bg-paper px-5 py-2 text-xs font-medium text-ink-muted md:grid ${ROW_COLS}`}>
              <span>Applicant</span><span>Status</span><span>Region, town</span><span>Format</span><span>Farm date</span><span className="text-right">Applied</span>
            </div>
            <ul className="divide-y divide-line border border-line bg-white">
              {filtered.map((a) => {
                const isOpen = open === a.id;
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      className={`grid min-h-11 w-full gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-paper sm:px-5 md:items-center ${ROW_COLS}`}
                      onClick={() => setOpen(isOpen ? null : a.id)}
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? `app-panel-${a.id}` : undefined}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-volta">{a.fullName}</span>
                        <span className="tnum block text-xs text-ink-muted">{a.ref}</span>
                      </span>
                      <span className="text-sm font-medium text-ink">{applicationStatusLabel(a.status)}</span>
                      <span className="truncate text-sm text-ink">{a.region}, {a.town}</span>
                      <span className="text-sm text-ink">{formatLabel(a.format)}</span>
                      <span className="tnum text-sm text-ink">
                        <span className="md:sr-only">Farm date: </span>
                        {a.session ? fmtDay(a.session.startsOn) : <span className="text-ink-muted">No farm date</span>}
                      </span>
                      <span className="tnum text-xs text-ink-muted md:text-right">
                        Applied {fmtDay(a.createdAt)}
                        <span className="sr-only">{isOpen ? ", hide details" : ", show details"}</span>
                      </span>
                    </button>
                    {isOpen && (
                      <ApplicationDetail a={a} sensitive={sensitive} token={token} onSaved={(p) => patchLocal(a.id, p)} />
                    )}
                  </li>
                );
              })}
            </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
