"use client";

// Order requests: the WhatsApp order requests customers send from the
// marketplace and fingerlings pages. Staff set a status, keep notes, message the
// customer and export the list. Nothing is paid on the site (CLAUDE.md section 4).

import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useStaff } from "@/lib/als/store";
import { api } from "@/lib/als/api";
import {
  ORDER_STATUSES, ORDER_STATUS_LABEL, dateText, ghsText, orderMessage, waDigits, type OrderLine,
} from "@/lib/als/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

export type OrderDTO = {
  id: string; orderNumber: string; customerName: string; customerPhone: string;
  fulfilment: string; deliveryLocation: string | null; preferredDate: string | null;
  items: OrderLine[]; total: number; customerNote: string | null;
  status: string; staffNotes: string | null; whatsappOpened: boolean;
  createdAt: string; updatedAt: string;
};

// ---------- shared with the requests tab ----------

export const STATUS_OPTIONS = ORDER_STATUSES.map((s) => ({ value: s as string, label: ORDER_STATUS_LABEL[s] }));
export const TRIGGER = "h-11 w-full rounded bg-paper data-[size=default]:h-11";
export const FIELD = "h-11 rounded bg-paper";
export const LINK_BUTTON = "inline-flex min-h-11 items-center rounded border border-volta px-4 text-sm font-semibold text-volta hover:bg-volta hover:text-paper";

export function statusLabel(s: string): string {
  return ORDER_STATUS_LABEL[s] ?? s;
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, "")}`;
}

export function waLink(phone: string, text: string): string {
  return `https://wa.me/${waDigits(phone)}?text=${encodeURIComponent(text)}`;
}

/** "29 Nov 2026, 14:05" in the viewer's local time. */
export function receivedText(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-ink-muted">{term}</dt>
      <dd className="mt-0.5 break-words text-sm text-ink">{children}</dd>
    </div>
  );
}

export const STATUS_SENTENCE: Record<string, string> = {
  NEW: "We have your request and will confirm availability soon.",
  CONTACTED: "We are checking availability for you.",
  CONFIRMED: "Your order is confirmed. We will agree payment and the date with you directly.",
  COMPLETED: "Thank you for your order.",
  CANCELLED: "This request has been cancelled.",
};

// ---------- helpers ----------

function lineText(i: OrderLine): string {
  return `${i.qty.toLocaleString("en-GB")} x ${i.name}${i.variant ? ` (${i.variant})` : ""}`;
}

function itemsSummary(items: OrderLine[]): string {
  if (items.length === 0) return "No items";
  const first = lineText(items[0]);
  return items.length === 1 ? first : `${first} and ${items.length - 1} more`;
}

function fulfilmentText(o: OrderDTO): string {
  return o.fulfilment === "DELIVERY" ? `Delivery to ${o.deliveryLocation || "location to agree"}` : "Farm pickup at Akuse";
}

function customerWaText(o: OrderDTO): string {
  return `Hello ${firstName(o.customerName)}, this is Aquatic Link Solutions about your order request ${o.orderNumber}. ${STATUS_SENTENCE[o.status] ?? ""}`.trim();
}

function asRequest(o: OrderDTO) {
  return {
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    fulfilment: (o.fulfilment === "DELIVERY" ? "DELIVERY" : "PICKUP") as "PICKUP" | "DELIVERY",
    deliveryLocation: o.deliveryLocation,
    preferredDate: o.preferredDate,
    items: o.items,
    total: o.total,
    customerNote: o.customerNote,
  };
}

function localISODate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ---------- CSV export ----------

function csvCell(v: string): string {
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

function exportCsv(rows: OrderDTO[]) {
  const head = ["ref", "received", "name", "phone", "fulfilment", "location", "preferred date", "items", "total (GHS)", "status", "staff notes"];
  const body = rows.map((o) => [
    o.orderNumber,
    receivedText(o.createdAt),
    o.customerName,
    o.customerPhone,
    o.fulfilment === "DELIVERY" ? "Delivery" : "Pickup",
    o.fulfilment === "DELIVERY" ? o.deliveryLocation ?? "" : "Akuse farm",
    o.preferredDate ?? "",
    o.items.map(lineText).join("; "),
    o.total.toFixed(2),
    statusLabel(o.status),
    o.staffNotes ?? "",
  ]);
  const text = "﻿" + [head, ...body].map((r) => r.map((c) => csvCell(String(c))).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `als-order-requests-${localISODate()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Written out in full so Tailwind sees the class at build time.
const ROW_COLS = "md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.6fr)]";

// ---------- expanded row ----------

function OrderDetail({ o, token, onSaved }: { o: OrderDTO; token: string | null; onSaved: (patch: Partial<OrderDTO>) => void }) {
  const uid = useId();
  const [status, setStatus] = useState(o.status);
  const [notes, setNotes] = useState(o.staffNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [noteState, setNoteState] = useState<"" | "saving" | "saved" | "failed">("");
  const changed = status !== o.status;

  async function saveStatus() {
    if (!changed) return;
    setSaving(true);
    try {
      await api("/api/admin/orders", { method: "PATCH", token, body: { orderNumber: o.orderNumber, status } });
      onSaved({ status });
      toast({ title: "Status saved.", description: `${o.orderNumber} is now ${statusLabel(status)}.` });
    } catch (e) {
      toast({ title: "Status not saved", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function saveNotes() {
    if (notes.trim() === (o.staffNotes ?? "")) return;
    setNoteState("saving");
    try {
      await api("/api/admin/orders", { method: "PATCH", token, body: { orderNumber: o.orderNumber, staffNotes: notes } });
      onSaved({ staffNotes: notes.trim() || null });
      setNoteState("saved");
    } catch (e) {
      setNoteState("failed");
      toast({ title: "Note not saved", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    }
  }

  async function copyOrder() {
    try {
      await navigator.clipboard.writeText(orderMessage(asRequest(o)));
      toast({ title: "Order copied", description: `${o.orderNumber} is on your clipboard.` });
    } catch {
      toast({ title: "Could not copy", description: "Your browser blocked the clipboard. Select the lines and copy them by hand.", variant: "destructive" });
    }
  }

  return (
    <div id={`order-panel-${o.id}`} className="border-t border-line bg-paper px-4 py-5 sm:px-5">
      <h4 className="text-base text-volta">Items requested</h4>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <caption className="sr-only">Items in order request {o.orderNumber}</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs font-medium text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Item</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Quantity</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Unit price</th>
              <th scope="col" className="py-2 text-right font-medium">Line total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {o.items.map((i, n) => (
              <tr key={`${i.refId}-${n}`}>
                <td className="py-2 pr-3 text-ink">
                  {i.name}
                  {i.variant && <span className="text-ink-muted"> ({i.variant})</span>}
                </td>
                <td className="tnum py-2 pr-3 text-right text-ink">{i.qty.toLocaleString("en-GB")} {i.unit}{i.qty === 1 ? "" : "s"}</td>
                <td className="tnum py-2 pr-3 text-right text-ink">{ghsText(i.unitPrice)}</td>
                <td className="tnum py-2 text-right text-ink">{ghsText(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-line">
              <th scope="row" colSpan={3} className="py-2 pr-3 text-right font-semibold text-ink">Total</th>
              <td className="tnum py-2 text-right font-semibold text-volta">{ghsText(o.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail term="Phone"><a className="tnum text-sea underline underline-offset-2" href={telHref(o.customerPhone)}>{o.customerPhone}</a></Detail>
        <Detail term="Pickup or delivery">{fulfilmentText(o)}</Detail>
        <Detail term="Preferred date">{dateText(o.preferredDate)}</Detail>
        <Detail term="Received">{receivedText(o.createdAt)}</Detail>
        <Detail term="Customer opened WhatsApp">{o.whatsappOpened ? "yes" : "no"}</Detail>
        <Detail term="Customer note">{o.customerNote || "None"}</Detail>
      </dl>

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
              <button type="button" className="min-h-11 px-2 text-sm text-ink-muted underline underline-offset-2" onClick={() => setStatus(o.status)}>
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
        <a href={waLink(o.customerPhone, customerWaText(o))} target="_blank" rel="noreferrer" className={LINK_BUTTON}>
          Message {firstName(o.customerName)} on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
        <a href={telHref(o.customerPhone)} className="inline-flex min-h-11 items-center rounded border border-line px-4 text-sm font-semibold text-ink hover:bg-white">
          Call {o.customerPhone}
        </a>
        <Button variant="ghost" className="min-h-11 rounded text-sea" onClick={() => void copyOrder()}>Copy order</Button>
        <p className="w-full text-xs text-ink-muted">The WhatsApp message mentions the saved status: {statusLabel(o.status)}.</p>
      </div>
    </div>
  );
}

// ---------- tab ----------

export default function OrdersTab() {
  const token = useStaff((s) => s.token);
  const [orders, setOrders] = useState<OrderDTO[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await api<{ orders: OrderDTO[] }>("/api/admin/orders", { token });
      setOrders(d.orders);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load order requests.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const all = useMemo(() => orders ?? [], [orders]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const digits = term.replace(/[^0-9]/g, "");
    return all.filter((o) =>
      (statusF === "ALL" || o.status === statusF) &&
      (!term ||
        o.orderNumber.toLowerCase().includes(term) ||
        o.customerName.toLowerCase().includes(term) ||
        o.customerPhone.toLowerCase().includes(term) ||
        (digits.length >= 3 && o.customerPhone.replace(/[^0-9]/g, "").includes(digits)))
    );
  }, [all, q, statusF]);

  const filtersOn = q !== "" || statusF !== "ALL";
  function clearFilters() { setQ(""); setStatusF("ALL"); }

  function patchLocal(id: string, patch: Partial<OrderDTO>) {
    setOrders((prev) => (prev ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  const newCount = all.filter((o) => o.status === "NEW").length;

  const heading = (
    <div className="mb-6">
      <h2 className="text-2xl text-volta">Order requests</h2>
      <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-muted">
        Saved when a customer presses Send order on WhatsApp, so there is a record even if the chat is lost. Payment and dates are agreed with the customer directly.
      </p>
    </div>
  );

  if (loading && !orders) {
    return (
      <div>
        {heading}
        <div role="status" className="space-y-px border border-line bg-line">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse bg-paper" aria-hidden="true" />)}
          <span className="sr-only">Loading order requests</span>
        </div>
      </div>
    );
  }

  if (error && !orders) {
    return (
      <div>
        {heading}
        <div role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-4">
          <p className="text-sm font-semibold text-red-800">Could not load order requests.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <Button variant="outline" className="mt-3 min-h-11 rounded" onClick={() => void load()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {heading}

      {all.length === 0 ? (
        <div className="border border-line bg-paper px-5 py-10">
          <p className="mx-auto max-w-md text-center text-sm text-ink">No order requests yet. They appear here as soon as a customer sends one from the website.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 border-b border-line pb-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="space-y-1.5">
              <Label htmlFor="ord-search">Search by reference, name or phone</Label>
              <Input id="ord-search" type="search" className={FIELD} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ord-f-status">Status</Label>
              <Select value={statusF} onValueChange={setStatusF}>
                <SelectTrigger id="ord-f-status" className={TRIGGER}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  {STATUS_OPTIONS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p className="tnum text-sm text-ink" aria-live="polite">
              Showing {filtered.length} of {all.length}
              {newCount > 0 && <span className="text-ink-muted"> | {newCount} new</span>}
            </p>
            <div className="flex flex-wrap gap-2">
              {filtersOn && <Button variant="ghost" className="min-h-11 rounded" onClick={clearFilters}>Clear filters</Button>}
              <Button variant="outline" className="min-h-11 rounded border-line" onClick={() => exportCsv(filtered)} disabled={filtered.length === 0}>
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
              <p className="mx-auto max-w-md text-center text-sm text-ink">No order requests match these filters.</p>
              <div className="mt-3 flex justify-center">
                <Button variant="outline" className="min-h-11 rounded" onClick={clearFilters}>Clear filters</Button>
              </div>
            </div>
          ) : (
            <>
              <div aria-hidden="true" className={`hidden gap-x-4 border border-b-0 border-line bg-paper px-5 py-2 text-xs font-medium text-ink-muted md:grid ${ROW_COLS}`}>
                <span>Customer</span><span>Received</span><span>Items</span><span className="text-right">Total</span><span>Status</span><span>Pickup or delivery</span>
              </div>
              <ul className="divide-y divide-line border border-line bg-white">
                {filtered.map((o) => {
                  const isOpen = open === o.id;
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        className={`grid min-h-11 w-full gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-paper sm:px-5 md:items-center ${ROW_COLS}`}
                        onClick={() => setOpen(isOpen ? null : o.id)}
                        aria-expanded={isOpen}
                        aria-controls={isOpen ? `order-panel-${o.id}` : undefined}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-volta">{o.customerName}</span>
                          <span className="tnum block text-xs text-ink-muted">{o.orderNumber}</span>
                        </span>
                        <span className="tnum text-xs text-ink-muted md:text-sm md:text-ink">
                          <span className="md:sr-only">Received </span>{receivedText(o.createdAt)}
                        </span>
                        <span className="min-w-0 truncate text-sm text-ink">{itemsSummary(o.items)}</span>
                        <span className="tnum text-sm font-medium text-ink md:text-right">{ghsText(o.total)}</span>
                        <span className={`text-sm font-medium ${o.status === "NEW" ? "text-volta" : o.status === "CANCELLED" ? "text-ink-muted" : "text-ink"}`}>
                          <span className="md:sr-only">Status: </span>{statusLabel(o.status)}
                        </span>
                        <span className="min-w-0 text-sm text-ink">
                          <span className="block truncate">{o.fulfilment === "DELIVERY" ? `Delivery, ${o.deliveryLocation || "location to agree"}` : "Pickup at farm"}</span>
                          <span className="tnum block text-xs text-ink-muted">
                            Preferred: {dateText(o.preferredDate)}
                            <span className="sr-only">{isOpen ? ", hide details" : ", show details"}</span>
                          </span>
                        </span>
                      </button>
                      {isOpen && <OrderDetail o={o} token={token} onSaved={(p) => patchLocal(o.id, p)} />}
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
