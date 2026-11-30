"use client";

// Step 1 of 3: the request list. Kept in this browser until it is sent.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/als/store";
import { ghs } from "@/lib/als/format";

export default function RequestList() {
  const { items, setQty, remove, subtotal } = useCart();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []); // the list lives in this browser; wait for it before rendering

  if (!ready) return <p className="text-center text-lg text-ink-muted">Loading your list</p>;

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-center text-xl">Your request list is empty.</p>
        <p className="mt-3 text-center text-lg">Choose fingerlings or equipment, then come back here to send your request.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/fingerlings" className="inline-flex min-h-12 items-center rounded bg-action px-6 text-base font-semibold text-white hover:bg-action-hover">
            Fingerlings
          </Link>
          <Link href="/marketplace" className="inline-flex min-h-12 items-center rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50">
            Marketplace
          </Link>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl">
      <ul className="divide-y divide-line border-y border-line">
        {items.map((i) => (
          <li key={i.refId} className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
            <div>
              <Link
                href={i.kind === "FINGERLING" ? "/fingerlings" : `/marketplace/${i.slug}`}
                className="text-xl font-semibold text-volta underline-offset-4 hover:underline"
              >
                {i.name}
              </Link>
              {i.variant && <p className="text-base text-ink-muted">{i.variant}</p>}
              <p className="tnum mt-1 text-base">
                {ghs(i.unitPrice)} per {i.unit}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor={`rl-${i.refId}`} className="sr-only">
                Quantity of {i.name}
              </label>
              <input
                id={`rl-${i.refId}`}
                type="number"
                inputMode="numeric"
                min={1}
                value={i.qty}
                onChange={(e) => setQty(i.refId, Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                className="tnum h-11 w-28 rounded border border-input bg-paper px-3 text-base"
              />
              <span className="tnum min-w-28 text-right text-lg font-semibold">{ghs(i.lineTotal)}</span>
              <button
                type="button"
                onClick={() => remove(i.refId)}
                className="min-h-11 rounded px-3 text-base text-volta underline underline-offset-4 hover:bg-teal-50"
                aria-label={`Remove ${i.name}`}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="tnum mt-6 text-right text-2xl">
        Total <strong>{ghs(subtotal())}</strong>
      </p>
      <p className="mt-2 text-right text-base text-ink-muted">
        ALS confirms availability and the final price with you. Nothing is paid on this website.
      </p>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <Link href="/marketplace" className="inline-flex min-h-12 items-center rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50">
          Add more items
        </Link>
        <Link href="/request-list/details" className="inline-flex min-h-12 items-center rounded bg-action px-6 text-base font-semibold text-white hover:bg-action-hover">
          Continue
        </Link>
      </div>
    </div>
  );
}
