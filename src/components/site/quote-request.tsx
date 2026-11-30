"use client";

// Quote request for large fingerling orders (kept by decision, 28 Nov 2026).
// Saved through /api/quote; ALS replies by WhatsApp, phone or email.

import { useState } from "react";
import { api, throttle } from "@/lib/als/api";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Turnstile from "./turnstile";

const EMPTY = { name: "", org: "", phone: "", email: "", message: "" };

export default function QuoteRequest() {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [token, setToken] = useState("");
  const set =(k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!throttle("quote")) return;
    setBusy(true);
    try {
      await api("/api/quote", { method: "POST", body: { ...form, website: "", turnstileToken: token } });
      setDone(true);
      setForm(EMPTY);
    } catch (err) {
      toast({ title: "Could not send", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div role="status" className="rounded border border-line bg-paper p-6 text-lg leading-relaxed">
        Your quote request is saved with ALS. We will reply on WhatsApp, by phone or by email.
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-5 rounded border border-line bg-paper p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="q-name">Your name</Label>
          <Input id="q-name" required autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className="h-11" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="q-org">Farm or organisation (optional)</Label>
          <Input id="q-org" autoComplete="organization" value={form.org} onChange={(e) => set("org", e.target.value)} className="h-11" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="q-phone">Phone or WhatsApp</Label>
          <Input id="q-phone" required type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className="h-11" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="q-email">Email (optional)</Label>
          <Input id="q-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="h-11" />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="q-msg">What do you need?</Label>
        <Textarea
          id="q-msg"
          required
          minLength={10}
          rows={4}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="Size, how many fingerlings, where they are going and when you want to stock"
        />
      </div>
      <input type="text" name="website" value="" readOnly hidden aria-hidden="true" tabIndex={-1} autoComplete="off" />
      <Turnstile onToken={setToken} />
      <div>
        <Button type="submit" disabled={busy} className="h-12 rounded bg-action px-6 text-base font-semibold text-white hover:bg-action-hover">
          {busy ? "Sending" : "Send quote request"}
        </Button>
      </div>
    </form>
  );
}
