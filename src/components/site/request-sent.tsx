"use client";

// Step 3 of 3: the request is saved. The reference shows before WhatsApp
// opens; if WhatsApp does not open (a laptop abroad, say) the customer can
// copy the order or call (CLAUDE.md section 4).

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/als/api";
import { readStashedPhone, stashPhone } from "@/lib/als/routes";
import { orderMessage, ghsText, dateText, type OrderRequest } from "@/lib/als/orders";

type Order = OrderRequest & { status: string; whatsappOpened: boolean };

export default function RequestSent({ orderNumber, alsPhone }: { orderNumber: string; alsPhone: string }) {
  const [phone, setPhone] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [entered, setEntered] = useState("");

  const load = async (p: string) => {
    setError(null);
    try {
      const res = await api<{ order: Order }>(`/api/orders?number=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(p)}`);
      setOrder(res.order);
      stashPhone(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "We could not load that request.");
    }
  };

  useEffect(() => {
    const p = readStashedPhone();
    setPhone(p);
    if (p && orderNumber) void load(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber]);

  if (!orderNumber)
    return (
      <p className="text-center text-lg">
        No request reference was given.{" "}
        <Link href="/request-list" className="font-semibold text-volta underline underline-offset-4">Go to your request list</Link>
      </p>
    );

  if (phone === null) return <p className="text-center text-lg text-ink-muted">Loading your request</p>;

  if (!order)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void load(entered);
        }}
        className="mx-auto max-w-md space-y-4"
      >
        <p className="text-center text-lg">
          To show request <strong>{orderNumber}</strong>, enter the phone number you used.
        </p>
        <label htmlFor="rs-phone" className="sr-only">Phone number</label>
        <input id="rs-phone" type="tel" inputMode="tel" required value={entered} onChange={(e) => setEntered(e.target.value)} className="h-12 w-full rounded border border-input bg-paper px-3 text-base" />
        {error && <p role="alert" className="text-base text-red-800">{error}</p>}
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded bg-volta px-6 text-base font-semibold text-sand">
          Show my request
        </button>
      </form>
    );

  const text = orderMessage(order);
  const digits = alsPhone.replace(/[^0-9]/g, "");
  const markOpened = () => {
    void api("/api/orders", { method: "PATCH", body: { orderNumber: order.orderNumber, phone: order.customerPhone } }).catch(() => undefined);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div role="status" className="text-center">
        <p className="text-center text-lg">Your request is saved with ALS. Your reference is</p>
        <p className="tnum mt-2 text-center font-serif text-4xl font-semibold text-volta sm:text-5xl">{order.orderNumber}</p>
      </div>

      <div className="mt-10 rounded border border-line bg-paper p-5 sm:p-8">
        <h2 className="text-left text-2xl text-volta">Now send it to ALS on WhatsApp</h2>
        <p className="mt-3 text-lg leading-relaxed">The message is written for you. Press send in WhatsApp.</p>
        <a
          href={`https://wa.me/${digits}?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noreferrer"
          onClick={markOpened}
          className="wa-green mt-6 inline-flex min-h-12 w-full items-center justify-center rounded px-6 text-lg font-semibold text-white"
        >
          Open WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => void copy()} className="inline-flex min-h-12 items-center justify-center rounded border border-volta px-4 text-base font-semibold text-volta hover:bg-teal-50">
            {copied ? "Copied" : "Copy order"}
          </button>
          <a href={`tel:${alsPhone.replace(/\s+/g, "")}`} className="inline-flex min-h-12 items-center justify-center rounded border border-volta px-4 text-base font-semibold text-volta hover:bg-teal-50">
            Call ALS {alsPhone}
          </a>
        </div>
        <p className="mt-4 text-base text-ink-muted" aria-live="polite">
          {copied ? "The order is copied. Paste it into any message to ALS." : "WhatsApp did not open? Copy the order or call us. Your request is already saved."}
        </p>
        <details className="mt-6">
          <summary className="min-h-11 cursor-pointer py-2 text-base font-semibold text-volta">See the message</summary>
          <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded bg-sand p-4 text-sm leading-relaxed">{text}</pre>
        </details>
      </div>

      <div className="mt-10">
        <h2 className="text-left text-2xl text-volta">What happens next</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg leading-relaxed">
          <li>ALS checks availability and confirms your request on WhatsApp or by phone.</li>
          <li>
            We agree the price, payment and {order.fulfilment === "PICKUP" ? "pickup at the farm" : `delivery to ${order.deliveryLocation}`}
            {order.preferredDate ? `, aiming for ${dateText(order.preferredDate)}` : ""}. Payment is arranged directly with ALS staff, never on this website.
          </li>
          <li>Keep your reference, {order.orderNumber}, for any questions.</li>
        </ol>
        <p className="tnum mt-6 text-lg">
          Total requested: <strong>{ghsText(order.total)}</strong>
        </p>
      </div>
    </div>
  );
}
