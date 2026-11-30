"use client";

// Step 2 of 3: name, phone, pickup or delivery, preferred date. Pressing the
// button saves the request with ALS (CLAUDE.md section 4) and moves on to the
// screen that shows the reference before WhatsApp opens.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, useRequestDraft } from "@/lib/als/store";
import { stashPhone } from "@/lib/als/routes";
import { ghs } from "@/lib/als/format";
import { api, throttle } from "@/lib/als/api";
import Turnstile from "./turnstile";

const input = "h-12 w-full rounded border border-input bg-paper px-3 text-base";

export default function RequestDetails() {
  const router = useRouter();
  const { items, subtotal, clear } = useCart();
  const { draft, set } = useRequestDraft();
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => setReady(true), []);

  if (!ready) return <p className="text-center text-lg text-ink-muted">Loading</p>;
  if (items.length === 0)
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-center text-xl">Your request list is empty.</p>
        <p className="mt-6 text-center">
          <Link href="/fingerlings" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
            Choose fingerlings
          </Link>{" "}
          or{" "}
          <Link href="/marketplace" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
            browse the marketplace
          </Link>
          .
        </p>
      </div>
    );

  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!throttle("order")) return;
    setBusy(true);
    try {
      const res = await api<{ order: { orderNumber: string } }>("/api/orders", {
        method: "POST",
        body: {
          customerName: draft.name,
          customerPhone: draft.phone,
          fulfilment: draft.fulfilment,
          deliveryLocation: draft.deliveryLocation,
          preferredDate: draft.preferredDate,
          customerNote: draft.note,
          items: items.map((i) => ({ refId: i.refId, qty: i.qty, variant: i.variant })),
          website: "",
          turnstileToken: token,
        },
      });
      stashPhone(draft.phone);
      clear();
      router.push(`/request-list/sent?order=${encodeURIComponent(res.order.orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your request could not be saved. Please try again.");
      requestAnimationFrame(() => errorRef.current?.focus());
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1.2fr_1fr]">
      <form onSubmit={submit} className="space-y-6">
        <div className="grid gap-1.5">
          <label htmlFor="rd-name" className="text-base font-medium">Your name</label>
          <input id="rd-name" required autoComplete="name" value={draft.name} onChange={(e) => set({ name: e.target.value })} className={input} />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="rd-phone" className="text-base font-medium">Phone number, ideally WhatsApp</label>
          <input id="rd-phone" required type="tel" inputMode="tel" autoComplete="tel" value={draft.phone} onChange={(e) => set({ phone: e.target.value })} className={input} />
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-1 text-base font-medium">Pickup or delivery</legend>
          {([
            ["PICKUP", "Pick up at the farm in Akuse"],
            ["DELIVERY", "Delivery, ALS will confirm the cost"],
          ] as const).map(([v, label]) => (
            <label key={v} className="flex min-h-12 cursor-pointer items-center gap-3 rounded border border-line bg-paper px-4 has-[:checked]:border-volta has-[:checked]:bg-teal-50">
              <input type="radio" name="fulfilment" checked={draft.fulfilment === v} onChange={() => set({ fulfilment: v })} className="size-5 accent-[#0047AB]" />
              {label}
            </label>
          ))}
        </fieldset>
        {draft.fulfilment === "DELIVERY" && (
          <div className="grid gap-1.5">
            <label htmlFor="rd-loc" className="text-base font-medium">Where should we deliver?</label>
            <input id="rd-loc" required autoComplete="address-level2" value={draft.deliveryLocation} onChange={(e) => set({ deliveryLocation: e.target.value })} placeholder="Town and landmark" className={input} />
          </div>
        )}
        <div className="grid gap-1.5">
          <label htmlFor="rd-date" className="text-base font-medium">Preferred date (optional)</label>
          <input id="rd-date" type="date" min={today} value={draft.preferredDate} onChange={(e) => set({ preferredDate: e.target.value })} className={input} />
          <p className="text-sm text-ink-muted">Live fish go out on dates ALS confirms. We will agree the date with you.</p>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="rd-note" className="text-base font-medium">Anything else we should know? (optional)</label>
          <textarea id="rd-note" rows={3} value={draft.note} onChange={(e) => set({ note: e.target.value })} className="w-full rounded border border-input bg-paper px-3 py-2 text-base" />
        </div>

        <input type="text" name="website" value="" readOnly hidden aria-hidden="true" tabIndex={-1} autoComplete="off" />
        <Turnstile onToken={setToken} />
        {error && (
          <p ref={errorRef} tabIndex={-1} role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="wa-green inline-flex min-h-12 w-full items-center justify-center rounded px-6 text-base font-semibold text-white disabled:opacity-70 sm:w-auto">
          {busy ? "Saving your request" : "Save and send on WhatsApp"}
        </button>
        <p className="text-sm text-ink-muted">
          Your request is saved with ALS and given a reference number before WhatsApp opens. We use your details only to
          handle this request.
        </p>
      </form>

      <aside aria-labelledby="rd-summary" className="h-fit rounded border border-line bg-paper p-5 sm:p-6">
        <h2 id="rd-summary" className="text-left text-2xl text-volta">Your request</h2>
        <ul className="mt-4 divide-y divide-line">
          {items.map((i) => (
            <li key={i.refId} className="tnum flex justify-between gap-4 py-3 text-base">
              <span>
                {i.qty.toLocaleString("en-GB")} × {i.name}
                {i.variant && <span className="block text-sm text-ink-muted">{i.variant}</span>}
              </span>
              <span className="shrink-0 font-semibold">{ghs(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <p className="tnum mt-4 flex justify-between border-t border-line pt-4 text-lg">
          <span>Total</span>
          <strong>{ghs(subtotal())}</strong>
        </p>
        <p className="mt-4">
          <Link href="/request-list" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
            Change the list
          </Link>
        </p>
      </aside>
    </div>
  );
}
