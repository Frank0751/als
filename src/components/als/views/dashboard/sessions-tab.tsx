"use client";

// On-farm sessions for ALS Academy: open dates, set seats, close or reopen a
// date, and see who chose each one. Training is free, so there are no fees here.

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useStaff } from "@/lib/als/store";
import { api } from "@/lib/als/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { applicationStatusLabel, fmtRange } from "./applications-tab";

type SessionApplicant = { id: string; ref: string; fullName: string; phone: string; email: string | null; status: string; region: string; town: string };

type FarmSession = {
  id: string; startsOn: string; endsOn: string | null; location: string; seats: number;
  notes: string | null; isOpen: boolean; createdAt: string; applications: SessionApplicant[];
};

type FormState = { startsOn: string; endsOn: string; location: string; seats: string; notes: string };

const DEFAULT_LOCATION = "ALS farm, Akuse";
const EMPTY_FORM: FormState = { startsOn: "", endsOn: "", location: DEFAULT_LOCATION, seats: "", notes: "" };
const FIELD = "h-11 rounded bg-white";

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function checkForm(f: FormState): string {
  if (!f.startsOn) return "Choose the first day of the session.";
  if (f.endsOn && f.endsOn < f.startsOn) return "The last day cannot be before the first day.";
  if (!f.location.trim()) return "Enter where the session takes place.";
  const seats = Number(f.seats);
  if (!Number.isInteger(seats) || seats < 1) return "Seats must be a whole number, 1 or more.";
  return "";
}

function toBody(f: FormState) {
  return {
    startsOn: f.startsOn,
    endsOn: f.endsOn || null,
    location: f.location.trim(),
    seats: Number(f.seats),
    notes: f.notes.trim() || null,
  };
}

function SessionFields({ idPrefix, form, setForm }: { idPrefix: string; form: FormState; setForm: (f: FormState) => void }) {
  const set = (k: keyof FormState) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-start`}>First day</Label>
        <Input id={`${idPrefix}-start`} type="date" required className={FIELD} value={form.startsOn} onChange={set("startsOn")} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-end`}>Last day (optional)</Label>
        <Input id={`${idPrefix}-end`} type="date" className={FIELD} min={form.startsOn || undefined} value={form.endsOn} onChange={set("endsOn")} aria-describedby={`${idPrefix}-end-hint`} />
        <p id={`${idPrefix}-end-hint`} className="text-xs text-ink-muted">Leave empty for a one-day session.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-loc`}>Location</Label>
        <Input id={`${idPrefix}-loc`} required className={FIELD} value={form.location} onChange={set("location")} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-seats`}>Seats</Label>
        <Input id={`${idPrefix}-seats`} type="number" inputMode="numeric" min={1} step={1} required className={`${FIELD} tnum`} value={form.seats} onChange={set("seats")} />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${idPrefix}-notes`}>Notes for staff (optional)</Label>
        <Textarea id={`${idPrefix}-notes`} rows={2} className="rounded bg-white" value={form.notes} onChange={set("notes")} />
      </div>
    </div>
  );
}

function plainList(s: FarmSession): string {
  const lines = [`ALS Academy on-farm training, ${fmtRange(s.startsOn, s.endsOn)}, ${s.location}`, ""];
  s.applications.forEach((a, i) => lines.push(`${i + 1}. ${a.fullName}, ${a.phone}, ${applicationStatusLabel(a.status)}`));
  return lines.join("\n");
}

function SessionItem({ s, canEdit, busy, onToggle, onEdit, onDelete }: {
  s: FarmSession; canEdit: boolean; busy: boolean;
  onToggle: () => void; onEdit: () => void; onDelete: () => void;
}) {
  // "Not accepted" applicants do not hold a place, matching the public pages
  const chosen = s.applications.filter((a) => a.status !== "NOT_ACCEPTED").length;
  const full = chosen >= s.seats;

  async function copy() {
    try {
      await navigator.clipboard.writeText(plainList(s));
      toast({ title: "List copied", description: `${chosen} applicant${chosen === 1 ? "" : "s"} for ${fmtRange(s.startsOn, s.endsOn)}.` });
    } catch {
      toast({ title: "Could not copy", description: "Your browser blocked the clipboard. Select the names and copy them by hand.", variant: "destructive" });
    }
  }

  return (
    <li className="border-t border-line py-6 first:border-t-0">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h4 className="tnum text-lg text-volta">{fmtRange(s.startsOn, s.endsOn)}</h4>
          <p className="text-sm text-ink">{s.location}</p>
          <p className="tnum mt-1 text-sm text-ink">
            {chosen} of {s.seats} seats chosen{full ? ", full" : ""}
            <span className="text-ink-muted"> | </span>
            <span className={s.isOpen ? "font-semibold text-volta" : "font-semibold text-ink-muted"}>
              {s.isOpen ? "Open for applications" : "Closed"}
            </span>
          </p>
          {s.notes && <p className="mt-2 max-w-prose text-sm text-ink-muted">{s.notes}</p>}
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="min-h-11 rounded border-line" onClick={onToggle} disabled={busy}>
              {s.isOpen ? "Close date" : "Reopen date"}
            </Button>
            <Button variant="outline" className="min-h-11 rounded border-line" onClick={onEdit} disabled={busy}>Edit</Button>
            <Button variant="ghost" className="min-h-11 rounded text-red-800 hover:bg-red-50 hover:text-red-900" onClick={onDelete} disabled={busy}>Delete</Button>
          </div>
        )}
      </div>

      <div className="mt-4">
        {chosen === 0 ? (
          <p className="text-sm text-ink-muted">No applicants have chosen this date yet.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h5 className="text-sm text-ink">Applicants who chose this date</h5>
              <Button variant="ghost" className="min-h-11 rounded text-sea" onClick={() => void copy()}>Copy list</Button>
            </div>
            <ol className="mt-1 divide-y divide-line border-y border-line">
              {s.applications.map((a) => (
                <li key={a.id} className="grid gap-x-4 gap-y-0.5 py-2.5 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.3fr)] sm:items-center">
                  <span className="min-w-0 truncate font-medium text-ink">{a.fullName}</span>
                  <span className="tnum text-xs text-ink-muted">{a.ref}</span>
                  <span className="text-ink">{applicationStatusLabel(a.status)}</span>
                  <a href={`tel:${a.phone.replace(/\s+/g, "")}`} className="tnum inline-flex min-h-11 items-center text-sea underline underline-offset-2 sm:min-h-0">
                    {a.phone}<span className="sr-only">, call {a.fullName}</span>
                  </a>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </li>
  );
}

export default function SessionsTab() {
  const token = useStaff((s) => s.token);
  const staff = useStaff((s) => s.staff);
  const canEdit = staff?.role === "OWNER" || staff?.role === "MANAGER";

  const [sessions, setSessions] = useState<FarmSession[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState<FarmSession | null>(null);
  const [editForm, setEditForm] = useState<FormState>(EMPTY_FORM);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleting, setDeleting] = useState<FarmSession | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await api<{ sessions: FarmSession[] }>("/api/admin/sessions", { token });
      setSessions(d.sessions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load sessions.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const { upcoming, past } = useMemo(() => {
    const today = todayISO();
    const all = sessions ?? [];
    const up = all.filter((s) => (s.endsOn ?? s.startsOn) >= today).sort((a, b) => a.startsOn.localeCompare(b.startsOn));
    const old = all.filter((s) => (s.endsOn ?? s.startsOn) < today).sort((a, b) => b.startsOn.localeCompare(a.startsOn));
    return { upcoming: up, past: old };
  }, [sessions]);

  async function create(e: FormEvent) {
    e.preventDefault();
    const problem = checkForm(form);
    setFormError(problem);
    if (problem) return;
    setCreating(true);
    try {
      await api("/api/admin/sessions", { method: "POST", token, body: toBody(form) });
      toast({ title: "Date opened", description: `${fmtRange(form.startsOn, form.endsOn || null)} now shows on the application form.` });
      setForm(EMPTY_FORM);
      void load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not open this date.");
    } finally {
      setCreating(false);
    }
  }

  async function toggle(s: FarmSession) {
    setBusyId(s.id);
    try {
      await api("/api/admin/sessions", { method: "PATCH", token, body: { id: s.id, isOpen: !s.isOpen } });
      setSessions((prev) => (prev ?? []).map((x) => (x.id === s.id ? { ...x, isOpen: !s.isOpen } : x)));
      toast({ title: s.isOpen ? "Date closed" : "Date reopened", description: s.isOpen ? "Applicants can no longer choose it." : "Applicants can choose it again." });
    } catch (e) {
      toast({ title: "Could not update the date", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  }

  function startEdit(s: FarmSession) {
    setEditing(s);
    setEditError("");
    setEditForm({ startsOn: s.startsOn, endsOn: s.endsOn ?? "", location: s.location, seats: String(s.seats), notes: s.notes ?? "" });
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const problem = checkForm(editForm);
    setEditError(problem);
    if (problem) return;
    setSavingEdit(true);
    try {
      await api("/api/admin/sessions", { method: "PATCH", token, body: { id: editing.id, ...toBody(editForm) } });
      toast({ title: "Session updated" });
      setEditing(null);
      void load();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    try {
      await api(`/api/admin/sessions?id=${encodeURIComponent(deleting.id)}`, { method: "DELETE", token });
      toast({ title: "Session deleted", description: "Applicants who chose it keep their application, now with no farm date." });
      setDeleting(null);
      void load();
    } catch (e) {
      toast({ title: "Could not delete", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setRemoving(false);
    }
  }

  const renderGroup = (list: FarmSession[]) => (
    <ul>
      {list.map((s) => (
        <SessionItem
          key={s.id}
          s={s}
          canEdit={canEdit}
          busy={busyId === s.id}
          onToggle={() => void toggle(s)}
          onEdit={() => startEdit(s)}
          onDelete={() => setDeleting(s)}
        />
      ))}
    </ul>
  );

  const editSeatsBelow = editing && Number(editForm.seats) < editing.applications.length;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl text-volta">On-farm sessions</h2>
        <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-muted">Dates ALS opens for on-farm training. Applicants choose one on the Apply to Train form.</p>
      </div>

      {canEdit ? (
        <form onSubmit={(e) => void create(e)} noValidate className="border border-line bg-paper p-4 sm:p-5" aria-labelledby="new-session-title">
          <h3 id="new-session-title" className="text-lg text-volta">Open a new date</h3>
          <div className="mt-4">
            <SessionFields idPrefix="new" form={form} setForm={setForm} />
          </div>
          {formError && <p role="alert" className="mt-3 text-sm font-medium text-red-800">{formError}</p>}
          <Button type="submit" className="mt-4 min-h-11 rounded bg-action px-5 font-semibold text-white hover:bg-action/90" disabled={creating}>
            {creating ? "Opening date" : "Open this date"}
          </Button>
        </form>
      ) : (
        <p className="border border-line bg-paper px-4 py-3 text-sm text-ink">You can see the dates and who chose them. A manager or the owner opens and edits dates.</p>
      )}

      <section className="mt-8" aria-labelledby="upcoming-title">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
          <h3 id="upcoming-title" className="text-lg text-volta">Upcoming dates</h3>
          <Button variant="ghost" className="min-h-11 rounded" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing" : "Refresh"}</Button>
        </div>

        {loading && !sessions ? (
          <div role="status" className="space-y-3 py-6">
            {[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-sm bg-paper" aria-hidden="true" />)}
            <span className="sr-only">Loading sessions</span>
          </div>
        ) : error && !sessions ? (
          <div role="alert" className="mt-4 rounded border border-red-200 bg-red-50 px-4 py-4">
            <p className="text-sm font-semibold text-red-800">Could not load sessions.</p>
            <p className="mt-1 text-sm text-red-800">{error}</p>
            <Button variant="outline" className="mt-3 min-h-11 rounded" onClick={() => void load()}>Retry</Button>
          </div>
        ) : (
          <>
            {error && <p role="alert" className="mt-3 text-sm text-red-800">Refresh failed: {error}</p>}
            {(sessions ?? []).length === 0 ? (
              <p className="py-8 text-center text-sm text-ink">
                {canEdit ? "No dates open yet. Open the first on-farm date above." : "No dates open yet."}
              </p>
            ) : upcoming.length === 0 ? (
              <p className="py-6 text-sm text-ink-muted">No upcoming dates. Past sessions are listed below.</p>
            ) : (
              renderGroup(upcoming)
            )}
          </>
        )}
      </section>

      {past.length > 0 && (
        <section className="mt-10" aria-labelledby="past-title">
          <h3 id="past-title" className="border-b border-line pb-2 text-lg text-volta">Past sessions</h3>
          {renderGroup(past)}
        </section>
      )}

      <Dialog open={!!editing} onOpenChange={(v) => { if (!v && !savingEdit) setEditing(null); }}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded sm:max-w-lg">
          <form onSubmit={(e) => void saveEdit(e)} noValidate>
            <DialogHeader>
              <DialogTitle className="text-left text-volta">Edit session</DialogTitle>
              <DialogDescription>{editing ? `${fmtRange(editing.startsOn, editing.endsOn)}, ${editing.applications.length} chosen` : ""}</DialogDescription>
            </DialogHeader>
            <div className="mt-4">
              <SessionFields idPrefix="edit" form={editForm} setForm={setEditForm} />
            </div>
            {editSeatsBelow && (
              <p className="mt-3 text-sm text-ink">More applicants have chosen this date than the new seat count. Nobody is removed; the date shows as full.</p>
            )}
            {editError && <p role="alert" className="mt-3 text-sm font-medium text-red-800">{editError}</p>}
            <DialogFooter className="mt-5 gap-2">
              <Button type="button" variant="outline" className="min-h-11 rounded" onClick={() => setEditing(null)} disabled={savingEdit}>Cancel</Button>
              <Button type="submit" className="min-h-11 rounded bg-volta text-paper hover:bg-volta/90" disabled={savingEdit}>{savingEdit ? "Saving" : "Save changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(v) => { if (!v && !removing) setDeleting(null); }}>
        <DialogContent className="rounded sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-left text-volta">Delete this session?</DialogTitle>
            <DialogDescription className="text-ink">
              {deleting && `${fmtRange(deleting.startsOn, deleting.endsOn)} at ${deleting.location} will be removed. `}
              {deleting && deleting.applications.length > 0
                ? `The ${deleting.applications.length} applicant${deleting.applications.length === 1 ? "" : "s"} who chose it keep their application, with no farm date. Let them know on WhatsApp and offer another date.`
                : "No applicants have chosen it."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11 rounded" onClick={() => setDeleting(null)} disabled={removing}>Keep session</Button>
            <Button variant="destructive" className="min-h-11 rounded" onClick={() => void confirmDelete()} disabled={removing}>{removing ? "Deleting" : "Delete session"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
