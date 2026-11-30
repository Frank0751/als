"use client";

// One form for contact and partnership enquiries. Both save through
// /api/contact (Turnstile-checked) and appear under Enquiries in the admin.

import { useState } from "react";
import { api, throttle } from "@/lib/als/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Turnstile from "./turnstile";

type Kind = "contact" | "partnership";

const CONTACT_TOPICS = [
  "Fingerlings",
  "Equipment from the marketplace",
  "Training",
  "Partnership or investment",
  "A problem using this website",
  "Something else",
];

export const PARTNER_TYPES = ["Investor", "Development partner", "NGO", "Buyer", "Research institution", "Something else"];

export default function EnquiryForm({ kind }: { kind: Kind }) {
  const partner = kind === "partnership";
  const [form, setForm] = useState({ name: "", org: "", email: "", phone: "", topic: "", message: "" });
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const p = partner ? "pe" : "ce";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.email.trim() && !form.phone.trim()) {
      setError("Please give an email address or a phone number so we can reply.");
      return;
    }
    if (!throttle(kind)) return;
    setBusy(true);
    try {
      const subject = partner ? `Partnership enquiry: ${form.topic || "General"}` : form.topic || "Something else";
      const message = partner
        ? `Organisation: ${form.org || "not given"}\nPartnership type: ${form.topic || "not given"}\n\n${form.message}`
        : form.message;
      const res = await api<{ message: string }>("/api/contact", {
        method: "POST",
        body: { name: form.name, email: form.email || undefined, phone: form.phone || undefined, subject, message, website: "", turnstileToken: token },
      });
      setDone(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div role="status" className="rounded border border-line bg-paper p-6 text-lg leading-relaxed sm:p-8">
        <p className="font-semibold text-volta">Thank you, {form.name.trim().split(" ")[0] || "we have your message"}.</p>
        <p className="mt-2">{done}</p>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate={false} className="grid gap-5 rounded border border-line bg-paper p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={`${p}-name`}>Your name</Label>
          <Input id={`${p}-name`} required autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className="h-11" />
        </div>
        {partner ? (
          <div className="grid gap-1.5">
            <Label htmlFor={`${p}-org`}>Organisation</Label>
            <Input id={`${p}-org`} autoComplete="organization" value={form.org} onChange={(e) => set("org", e.target.value)} className="h-11" />
          </div>
        ) : (
          <div className="grid gap-1.5">
            <Label htmlFor={`${p}-topic`}>What is it about?</Label>
            <select
              id={`${p}-topic`}
              required
              value={form.topic}
              onChange={(e) => set("topic", e.target.value)}
              className="h-11 rounded-md border border-input bg-transparent px-3 text-base"
            >
              <option value="">Choose one</option>
              {CONTACT_TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        )}
        <div className="grid gap-1.5">
          <Label htmlFor={`${p}-email`}>Email</Label>
          <Input id={`${p}-email`} type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="h-11" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${p}-phone`}>Phone or WhatsApp</Label>
          <Input id={`${p}-phone`} type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className="h-11" />
        </div>
      </div>
      <p className="-mt-2 text-sm text-ink-muted">Give at least one of email or phone so we can reply.</p>

      {partner && (
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">Type of partnership</legend>
          <div className="flex flex-wrap gap-2">
            {PARTNER_TYPES.map((t) => (
              <label key={t} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded border border-line px-3 has-[:checked]:border-volta has-[:checked]:bg-teal-50">
                <input type="radio" name={`${p}-type`} value={t} checked={form.topic === t} onChange={() => set("topic", t)} className="accent-[#0047AB]" />
                {t}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid gap-1.5">
        <Label htmlFor={`${p}-msg`}>Message</Label>
        <Textarea
          id={`${p}-msg`}
          required
          minLength={10}
          rows={5}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={partner ? "What you have in mind, and how you would like to work with ALS" : ""}
        />
      </div>

      <input type="text" name="website" value="" readOnly hidden aria-hidden="true" tabIndex={-1} autoComplete="off" />
      <Turnstile onToken={setToken} />

      {error && (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" disabled={busy} className="h-12 rounded bg-action px-6 text-base font-semibold text-white hover:bg-action-hover">
          {busy ? "Sending" : partner ? "Send enquiry" : "Send message"}
        </Button>
      </div>
      <p className="text-sm text-ink-muted">
        We use your details only to reply. See the{" "}
        <a href="/privacy" className="underline underline-offset-2">
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
