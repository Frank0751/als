"use client";

// Notify me and quotes: customers who asked to hear when a fingerling size or
// item can be booked again, and quote requests for larger or custom orders.

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useStaff } from "@/lib/als/store";
import { api } from "@/lib/als/api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  Detail, LINK_BUTTON, STATUS_OPTIONS, TRIGGER, firstName, receivedText, statusLabel, telHref, waLink,
} from "./orders-tab";

type NotifyDTO = {
  id: string; productId: string; product: { name: string; kind: string };
  name: string; phone: string; notifiedAt: string | null; createdAt: string;
};

type QuoteDTO = {
  id: string; name: string; org: string | null; phone: string; email: string | null;
  message: string; status: string; staffNotes: string | null; createdAt: string;
};

type Loaded = { notify: NotifyDTO[]; quotes: QuoteDTO[] };

// Written out in full so Tailwind sees the class at build time.
const NOTIFY_COLS = "sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)]";
const QUOTE_COLS = "md:grid-cols-[minmax(0,1.6fr)_minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1fr)]";

// ---------- notify me ----------

function NotifyRow({ n, busy, onToggle }: { n: NotifyDTO; busy: boolean; onToggle: (v: boolean) => void }) {
  const uid = useId();
  const text = `Hello ${firstName(n.name)}, this is Aquatic Link Solutions. ${n.product.name} is ready to book again.`;
  return (
    <li className={`grid gap-x-4 gap-y-1 py-3 text-sm sm:items-center ${NOTIFY_COLS}`}>
      <span className="min-w-0">
        <span className="block truncate font-medium text-ink">{n.name}</span>
        <span className="tnum block text-xs text-ink-muted">Asked {receivedText(n.createdAt)}</span>
      </span>
      <span className="flex flex-wrap items-center gap-x-4">
        <a href={telHref(n.phone)} className="tnum inline-flex min-h-11 items-center text-sea underline underline-offset-2">
          {n.phone}<span className="sr-only">, call {n.name}</span>
        </a>
        <a href={waLink(n.phone, text)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-volta underline underline-offset-2">
          WhatsApp<span className="sr-only"> {n.name} (opens WhatsApp)</span>
        </a>
      </span>
      <span className="text-xs text-ink-muted">{n.notifiedAt ? `Told ${receivedText(n.notifiedAt)}` : "Not told yet"}</span>
      <span className="flex min-h-11 items-center gap-3">
        <Checkbox id={`${uid}-told`} checked={Boolean(n.notifiedAt)} disabled={busy} onCheckedChange={(v) => onToggle(v === true)} className="size-5" />
        <Label htmlFor={`${uid}-told`} className="cursor-pointer">Mark as told<span className="sr-only">: {n.name}, {n.product.name}</span></Label>
      </span>
    </li>
  );
}

// ---------- quotes ----------

function QuoteDetail({ qr, token, onSaved }: { qr: QuoteDTO; token: string | null; onSaved: (p: Partial<QuoteDTO>) => void }) {
  const uid = useId();
  const [status, setStatus] = useState(qr.status);
  const [notes, setNotes] = useState(qr.staffNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [noteState, setNoteState] = useState<"" | "saving" | "saved" | "failed">("");
  const changed = status !== qr.status;

  async function saveStatus() {
    if (!changed) return;
    setSaving(true);
    try {
      await api("/api/admin/requests", { method: "PATCH", token, body: { type: "quote", id: qr.id, status } });
      onSaved({ status });
      toast({ title: "Status saved.", description: `Quote from ${qr.name} is now ${statusLabel(status)}.` });
    } catch (e) {
      toast({ title: "Status not saved", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function saveNotes() {
    if (notes.trim() === (qr.staffNotes ?? "")) return;
    setNoteState("saving");
    try {
      await api("/api/admin/requests", { method: "PATCH", token, body: { type: "quote", id: qr.id, staffNotes: notes } });
      onSaved({ staffNotes: notes.trim() || null });
      setNoteState("saved");
    } catch (e) {
      setNoteState("failed");
      toast({ title: "Note not saved", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    }
  }

  const waText = `Hello ${firstName(qr.name)}, this is Aquatic Link Solutions about your quote request.`;

  return (
    <div id={`quote-panel-${qr.id}`} className="border-t border-line bg-paper px-4 py-5 sm:px-5">
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail term="Organisation">{qr.org || "Not given"}</Detail>
        <Detail term="Phone"><a className="tnum text-sea underline underline-offset-2" href={telHref(qr.phone)}>{qr.phone}</a></Detail>
        <Detail term="Email">{qr.email ? <a className="text-sea underline underline-offset-2" href={`mailto:${qr.email}`}>{qr.email}</a> : "Not given"}</Detail>
      </dl>
      <div className="mt-4">
        <h4 className="text-sm text-ink">Message</h4>
        <p className="mt-1 max-w-prose whitespace-pre-wrap text-sm text-ink">{qr.message}</p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`${uid}-status`}>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id={`${uid}-status`} className={TRIGGER}><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button className="min-h-11 rounded bg-volta px-5 text-paper hover:bg-volta/90" onClick={() => void saveStatus()} disabled={!changed || saving}>
              {saving ? "Saving" : "Save status"}
            </Button>
            {changed && !saving && (
              <button type="button" className="min-h-11 px-2 text-sm text-ink-muted underline underline-offset-2" onClick={() => setStatus(qr.status)}>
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
        <a href={waLink(qr.phone, waText)} target="_blank" rel="noreferrer" className={LINK_BUTTON}>
          Message {firstName(qr.name)} on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
        <a href={telHref(qr.phone)} className="inline-flex min-h-11 items-center rounded border border-line px-4 text-sm font-semibold text-ink hover:bg-white">
          Call {qr.phone}
        </a>
      </div>
    </div>
  );
}

// ---------- tab ----------

export default function RequestsTab() {
  const token = useStaff((s) => s.token);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [showTold, setShowTold] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await api<Loaded>("/api/admin/requests", { token });
      setData({ notify: d.notify, quotes: d.quotes });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load requests.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const notify = useMemo(() => data?.notify ?? [], [data]);
  const quotes = useMemo(() => data?.quotes ?? [], [data]);
  const waiting = notify.filter((n) => !n.notifiedAt).length;

  const groups = useMemo(() => {
    const map = new Map<string, { name: string; kind: string; rows: NotifyDTO[] }>();
    for (const n of notify) {
      if (!showTold && n.notifiedAt) continue;
      const g = map.get(n.productId) ?? { name: n.product.name, kind: n.product.kind, rows: [] };
      g.rows.push(n);
      map.set(n.productId, g);
    }
    return Array.from(map.entries())
      .map(([id, g]) => ({ id, ...g }))
      .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "FINGERLING" ? -1 : 1));
  }, [notify, showTold]);

  async function toggleTold(n: NotifyDTO, notified: boolean) {
    setBusyId(n.id);
    try {
      await api("/api/admin/requests", { method: "PATCH", token, body: { type: "notify", id: n.id, notified } });
      const at = notified ? new Date().toISOString() : null;
      setData((d) => d && { ...d, notify: d.notify.map((x) => (x.id === n.id ? { ...x, notifiedAt: at } : x)) });
      toast({ title: notified ? "Marked as told" : "Marked as not told yet", description: `${n.name}, ${n.product.name}.` });
    } catch (e) {
      toast({ title: "Could not update", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  }

  function patchQuote(id: string, p: Partial<QuoteDTO>) {
    setData((d) => d && { ...d, quotes: d.quotes.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  }

  const heading = (
    <div className="mb-6">
      <h2 className="text-2xl text-volta">Notify me and quotes</h2>
      <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-muted">
        People waiting to hear when a fingerling size or item can be booked again, and requests for a quote.
      </p>
    </div>
  );

  if (loading && !data) {
    return (
      <div>
        {heading}
        <div role="status" className="space-y-px border border-line bg-line">
          {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse bg-paper" aria-hidden="true" />)}
          <span className="sr-only">Loading requests</span>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div>
        {heading}
        <div role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-4">
          <p className="text-sm font-semibold text-red-800">Could not load requests.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <Button variant="outline" className="mt-3 min-h-11 rounded" onClick={() => void load()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {heading}
      {error && <p role="alert" className="mb-3 text-sm text-red-800">Refresh failed: {error}</p>}

      <section aria-labelledby="notify-title">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
          <h3 id="notify-title" className="text-lg text-volta">Notify me</h3>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex min-h-11 items-center gap-2">
              <Checkbox id="notify-show-told" checked={showTold} onCheckedChange={(v) => setShowTold(v === true)} className="size-5" />
              <Label htmlFor="notify-show-told" className="cursor-pointer">Show people already told</Label>
            </span>
            <Button variant="ghost" className="min-h-11 rounded" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing" : "Refresh"}</Button>
          </div>
        </div>
        <p className="tnum py-3 text-sm text-ink" aria-live="polite">{waiting} waiting to be told, {notify.length} in total</p>

        {notify.length === 0 ? (
          <div className="border border-line bg-paper px-5 py-8">
            <p className="mx-auto max-w-md text-center text-sm text-ink">No one has asked to be told yet. Requests appear here when a size or item is fully booked or out of stock and a customer leaves their number.</p>
          </div>
        ) : groups.length === 0 ? (
          <div className="border border-line bg-paper px-5 py-8">
            <p className="mx-auto max-w-md text-center text-sm text-ink">Everyone who asked has been told.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {groups.map((g) => (
              <div key={g.id}>
                <h4 className="text-base text-volta">
                  {g.name}
                  <span className="tnum ml-2 text-sm font-normal text-ink-muted">
                    {g.kind === "FINGERLING" ? "Fingerlings" : "Marketplace"}, {g.rows.length} {g.rows.length === 1 ? "person" : "people"}
                  </span>
                </h4>
                <ul className="mt-1 divide-y divide-line border-y border-line">
                  {g.rows.map((n) => (
                    <NotifyRow key={n.id} n={n} busy={busyId === n.id} onToggle={(v) => void toggleTold(n, v)} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="quotes-title">
        <h3 id="quotes-title" className="border-b border-line pb-2 text-lg text-volta">Quote requests</h3>
        {quotes.length === 0 ? (
          <div className="mt-4 border border-line bg-paper px-5 py-8">
            <p className="mx-auto max-w-md text-center text-sm text-ink">No quote requests yet.</p>
          </div>
        ) : (
          <>
            <p className="tnum py-3 text-sm text-ink">{quotes.filter((x) => x.status === "NEW").length} new, {quotes.length} in total</p>
            <div aria-hidden="true" className={`hidden gap-x-4 border border-b-0 border-line bg-paper px-5 py-2 text-xs font-medium text-ink-muted md:grid ${QUOTE_COLS}`}>
              <span>From</span><span>Message</span><span>Status</span><span>Received</span>
            </div>
            <ul className="divide-y divide-line border border-line bg-white">
              {quotes.map((qr) => {
                const isOpen = open === qr.id;
                return (
                  <li key={qr.id}>
                    <button
                      type="button"
                      className={`grid min-h-11 w-full gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-paper sm:px-5 md:items-center ${QUOTE_COLS}`}
                      onClick={() => setOpen(isOpen ? null : qr.id)}
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? `quote-panel-${qr.id}` : undefined}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-volta">{qr.name}</span>
                        <span className="block truncate text-xs text-ink-muted">{qr.org || qr.phone}</span>
                      </span>
                      <span className="min-w-0 truncate text-sm text-ink">{qr.message}</span>
                      <span className={`text-sm font-medium ${qr.status === "NEW" ? "text-volta" : qr.status === "CANCELLED" ? "text-ink-muted" : "text-ink"}`}>
                        <span className="md:sr-only">Status: </span>{statusLabel(qr.status)}
                      </span>
                      <span className="tnum text-xs text-ink-muted">
                        {receivedText(qr.createdAt)}
                        <span className="sr-only">{isOpen ? ", hide details" : ", show details"}</span>
                      </span>
                    </button>
                    {isOpen && <QuoteDetail qr={qr} token={token} onSaved={(p) => patchQuote(qr.id, p)} />}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
