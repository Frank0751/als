"use client";

// The interactive part of one fingerling size: choose a quantity and add it to
// the request list, or, when ALS has no fish of this size to offer yet, ask to
// be told when the next batch is ready (CLAUDE.md section 4, user flow step 4).

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/als/store";
import { ghs, unitPriceFor } from "@/lib/als/format";
import type { PriceTier } from "@/lib/als/types";
import { toast } from "@/hooks/use-toast";
import { api, throttle } from "@/lib/als/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type FingerlingSize = {
  id: string;
  name: string;
  unit: string;
  price: number;
  priceTiers: PriceTier[] | null;
  availability: "AVAILABLE" | "LIMITED" | "FULLY_BOOKED" | "NEXT_CYCLE" | string;
  availabilityNote: string | null;
};

const QUICK = [500, 1000, 5000];

export default function FingerlingRequest({ size, nextDate }: { size: FingerlingSize; nextDate: string | null }) {
  const add = useCart((s) => s.add);
  const inList = useCart((s) => s.items.some((i) => i.refId === size.id));
  const [qty, setQty] = useState(1000);
  const [notifyOpen, setNotifyOpen] = useState(false);

  const fullyBooked = size.availability === "FULLY_BOOKED";
  const nextCycle = size.availability === "NEXT_CYCLE";
  const unitPrice = unitPriceFor(size.priceTiers, size.price, qty);
  const total = Math.round(qty * unitPrice * 100) / 100;
  const inputId = `qty-${size.id}`;

  const addToList = () => {
    if (!qty || qty < 1) return;
    add({
      kind: "FINGERLING",
      refId: size.id,
      name: size.name,
      variant: `${qty.toLocaleString("en-GB")} fingerlings${nextCycle ? ", next production cycle" : ""}`,
      qty,
      unit: size.unit,
      unitPrice,
      date: nextCycle ? null : nextDate,
    });
    toast({ title: "Added to your request list", description: `${qty.toLocaleString("en-GB")} × ${size.name}` });
  };

  return (
    <div>
      {fullyBooked ? (
        <p className="text-base leading-relaxed">
          No fish of this size can be booked right now.
        </p>
      ) : (
        <div>
          <Label htmlFor={inputId} className="text-base font-semibold">
            How many fingerlings?
          </Label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={1}
              step={100}
              value={qty || ""}
              onChange={(e) => setQty(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              className="h-11 w-32 rounded bg-paper text-base"
            />
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQty(q)}
                aria-pressed={qty === q}
                className="tnum h-11 rounded border border-line px-3 text-sm font-medium hover:border-volta aria-pressed:border-volta aria-pressed:bg-volta aria-pressed:text-sand"
              >
                {q.toLocaleString("en-GB")}
              </button>
            ))}
          </div>
          <p className="tnum mt-3 text-base" aria-live="polite">
            {qty > 0 ? (
              <>
                {qty.toLocaleString("en-GB")} × {ghs(unitPrice)} = <strong>{ghs(total)}</strong>
              </>
            ) : (
              "Enter a quantity"
            )}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {!fullyBooked && (
          <Button onClick={addToList} disabled={qty < 1} className="h-11 rounded bg-volta px-5 text-base text-sand hover:bg-teal-700">
            {nextCycle ? "Request from the next cycle" : "Add to request list"}
          </Button>
        )}
        {(fullyBooked || nextCycle) && (
          <Button
            variant="outline"
            onClick={() => setNotifyOpen(true)}
            className="h-11 rounded border-volta px-5 text-base text-volta hover:bg-teal-50"
          >
            Tell me when the next batch is ready
          </Button>
        )}
      </div>
      {inList && (
        <p className="mt-3 text-base">
          In your request list.{" "}
          <Link href="/request-list" className="font-semibold text-volta underline decoration-gold decoration-2 underline-offset-4">
            Review and send
          </Link>
        </p>
      )}

      <NotifyDialog size={size} open={notifyOpen} setOpen={setNotifyOpen} />
    </div>
  );
}

function NotifyDialog({ size, open, setOpen }: { size: FingerlingSize; open: boolean; setOpen: (v: boolean) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!throttle("notify")) return;
    setBusy(true);
    try {
      const res = await api<{ message: string }>("/api/notify", {
        method: "POST",
        body: { productId: size.id, name, phone, website: "" },
      });
      setDone(res.message);
    } catch (err) {
      toast({ title: "Could not save your request", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setDone(null);
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-left">Tell me when {size.name} is ready</DialogTitle>
          <DialogDescription className="text-left text-base">
            ALS will message you on WhatsApp when the next batch of this size can be booked.
          </DialogDescription>
        </DialogHeader>
        {done ? (
          <p className="text-base leading-relaxed" role="status">
            {done}
          </p>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`n-name-${size.id}`}>Your name</Label>
              <Input id={`n-name-${size.id}`} required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`n-phone-${size.id}`}>WhatsApp number</Label>
              <Input
                id={`n-phone-${size.id}`}
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11"
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={busy} className="h-11 w-full rounded bg-volta text-sand hover:bg-teal-700 sm:w-auto">
                {busy ? "Saving" : "Notify me"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
