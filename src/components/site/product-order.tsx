"use client";

// Ordering controls on a marketplace product page: quantity, add to the
// request list, or go straight to sending the request on WhatsApp. Out of
// stock items offer "Notify me" instead (CLAUDE.md section 4).

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/als/store";
import { ghs } from "@/lib/als/format";
import type { ProductDTO } from "@/lib/als/types";
import { toast } from "@/hooks/use-toast";
import { NotifyDialog } from "./fingerling-request";

export default function ProductOrder({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const inList = useCart((s) => s.items.some((i) => i.refId === product.id));
  const [qty, setQty] = useState(1);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const out = product.stockStatus === "OUT_OF_STOCK";

  const addLine = () =>
    add({
      kind: "MARKET",
      refId: product.id,
      slug: product.slug,
      name: product.name,
      variant: "",
      qty,
      unit: product.unit,
      unitPrice: product.price,
    });

  if (out)
    return (
      <div>
        <p className="text-lg">This item is out of stock. We can tell you when it is back.</p>
        <button
          type="button"
          onClick={() => setNotifyOpen(true)}
          className="mt-4 inline-flex min-h-12 items-center rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50"
        >
          Tell me when it is back
        </button>
        <NotifyDialog size={{ id: product.id, name: product.name }} open={notifyOpen} setOpen={setNotifyOpen} />
      </div>
    );

  return (
    <div>
      <label htmlFor="p-qty" className="text-base font-semibold">
        Quantity{product.unit === "each" ? "" : ` (${product.unit}s)`}
      </label>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          aria-label="One fewer"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="h-12 w-12 rounded border border-line text-xl hover:border-volta"
        >
          −
        </button>
        <input
          id="p-qty"
          type="number"
          inputMode="numeric"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
          className="tnum h-12 w-24 rounded border border-input bg-paper px-3 text-center text-lg"
        />
        <button
          type="button"
          aria-label="One more"
          onClick={() => setQty((q) => q + 1)}
          className="h-12 w-12 rounded border border-line text-xl hover:border-volta"
        >
          +
        </button>
      </div>
      <p className="tnum mt-3 text-lg" aria-live="polite">
        {qty} × {ghs(product.price)} = <strong>{ghs(Math.round(qty * product.price * 100) / 100)}</strong>
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            addLine();
            router.push("/request-list/details");
          }}
          className="wa-green inline-flex min-h-12 items-center rounded px-6 text-base font-semibold text-white"
        >
          Order on WhatsApp
        </button>
        <button
          type="button"
          onClick={() => {
            addLine();
            toast({ title: "Added to your request list", description: `${qty} × ${product.name}` });
          }}
          className="inline-flex min-h-12 items-center rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50"
        >
          Add to request list
        </button>
      </div>
      <p className="mt-3 text-base text-ink-muted">
        Order on WhatsApp takes you to a short form, then opens WhatsApp with your request written out.
      </p>
      {inList && (
        <p className="mt-3 text-base">
          In your request list.{" "}
          <Link href="/request-list" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
            Review and send
          </Link>
        </p>
      )}
    </div>
  );
}
