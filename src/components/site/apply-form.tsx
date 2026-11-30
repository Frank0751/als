"use client";

// ALS Academy application form (CLAUDE.md section 5). Training is free.
// Gender and disability questions are optional and explained; the answers
// are visible only to the owner and trainer roles.

import { useRef, useState } from "react";
import Link from "next/link";
import { api, throttle } from "@/lib/als/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Turnstile from "./turnstile";

export type SessionOption = { id: string; label: string; location: string; full: boolean; seatsLeft: number };

const REGIONS = [
  "Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East", "Northern",
  "Oti", "Savannah", "Upper East", "Upper West", "Volta", "Western", "Western North", "Outside Ghana",
];
const AGES = ["Under 18", "18 to 24", "25 to 34", "35 to 44", "45 to 54", "55 or older"];
const EXPERIENCE = [
  ["None yet", "I have not farmed fish before"],
  ["Beginner", "I have started, or tried once"],
  ["Practising farmer", "I farm fish now"],
] as const;
const FORMATS = [
  ["ON_FARM", "On the farm", "Practical sessions at our farm in Akuse"],
  ["ONLINE", "Online videos", "Lessons on this website, at your own pace"],
  ["EITHER", "Either works for me", ""],
] as const;
const SOURCES = ["A friend or family member", "Another fish farmer", "WhatsApp", "Facebook or other social media", "Radio or TV", "A church, mosque or community group", "An NGO or government programme", "Search engine", "Other"];
const GENDERS = ["Woman", "Man", "Prefer not to say"];

const field = "h-11 rounded bg-paper text-base";
const selectCls = "h-11 w-full rounded border border-input bg-paper px-3 text-base";

type Form = {
  fullName: string; phone: string; email: string; ageRange: string; region: string; town: string;
  experience: string; format: string; sessionId: string; source: string; gender: string;
  disabilityAnswer: "" | "no" | "yes"; disabilityNote: string; consent: boolean;
};
const EMPTY: Form = {
  fullName: "", phone: "", email: "", ageRange: "", region: "", town: "", experience: "", format: "",
  sessionId: "", source: "", gender: "", disabilityAnswer: "", disabilityNote: "", consent: false,
};

export default function ApplyForm({ sessions, alsPhone }: { sessions: SessionOption[]; alsPhone: string }) {
  const [f, setF] = useState<Form>(EMPTY);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ ref: string; emailed: boolean } | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  const showDates = f.format === "ON_FARM" || f.format === "EITHER";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!throttle("apply")) return;
    setBusy(true);
    try {
      const disability =
        f.disabilityAnswer === "yes" ? `Yes${f.disabilityNote.trim() ? `: ${f.disabilityNote.trim()}` : ""}` : f.disabilityAnswer === "no" ? "No" : "";
      const res = await api<{ ref: string; emailed: boolean }>("/api/applications", {
        method: "POST",
        body: {
          fullName: f.fullName, phone: f.phone, email: f.email, ageRange: f.ageRange, region: f.region, town: f.town,
          experience: f.experience, format: f.format, sessionId: showDates ? f.sessionId : "", source: f.source,
          gender: f.gender, disability, consent: f.consent, website: "", turnstileToken: token,
        },
      });
      setDone({ ref: res.ref, emailed: res.emailed });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your application could not be sent. Please try again.");
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const digits = alsPhone.replace(/[^0-9]/g, "");
    const msg = `Hello ALS, I have registered for ALS Academy. My reference is ${done.ref}. My name is ${f.fullName.trim()}.`;
    return (
      <div role="status" className="rounded border border-line bg-paper p-6 sm:p-10">
        <h2 className="text-3xl text-volta">Thank you, {f.fullName.trim().split(" ")[0]}</h2>
        <p className="mt-5 text-center text-lg">Your reference number is</p>
        <p className="tnum mt-1 text-center font-serif text-4xl font-semibold text-volta">{done.ref}</p>
        <div className="mx-auto mt-6 max-w-xl space-y-4 text-lg leading-relaxed">
          <p>
            Keep this number. Training is free. Enrolment dates will be announced soon, and we will contact you before
            then on WhatsApp, by phone{f.email ? " or by email" : ""}.
          </p>
          {done.emailed && <p>We have also sent a confirmation to {f.email}.</p>}
          <p>To make sure we have your number, you can send your reference to us on WhatsApp now.</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`}
            target="_blank"
            rel="noreferrer"
            className="wa-green inline-flex min-h-12 items-center rounded px-6 text-base font-semibold text-white"
          >
            Send my reference on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
          </a>
          <Link href="/training" className="inline-flex min-h-12 items-center rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50">
            Back to ALS Academy
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-10" noValidate={false}>
      <fieldset className="space-y-5">
        <legend className="font-serif text-2xl font-semibold text-volta">About you</legend>
        <div className="grid gap-1.5">
          <label htmlFor="a-name" className="text-base font-medium">Full name</label>
          <Input id="a-name" required autoComplete="name" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} className={field} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <label htmlFor="a-phone" className="text-base font-medium">Phone number, ideally WhatsApp</label>
            <Input id="a-phone" required type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} className={field} />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="a-email" className="text-base font-medium">Email (optional)</label>
            <Input id="a-email" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={field} />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="grid gap-1.5">
            <label htmlFor="a-age" className="text-base font-medium">Age</label>
            <select id="a-age" required value={f.ageRange} onChange={(e) => set("ageRange", e.target.value)} className={selectCls}>
              <option value="">Choose</option>
              {AGES.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="a-region" className="text-base font-medium">Region</label>
            <select id="a-region" required value={f.region} onChange={(e) => set("region", e.target.value)} className={selectCls}>
              <option value="">Choose</option>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="a-town" className="text-base font-medium">Town or community</label>
            <Input id="a-town" required autoComplete="address-level2" value={f.town} onChange={(e) => set("town", e.target.value)} className={field} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl font-semibold text-volta">Your fish farming experience</legend>
        <div className="grid gap-2">
          {EXPERIENCE.map(([v, hint]) => (
            <label key={v} className="flex min-h-12 cursor-pointer items-center gap-3 rounded border border-line bg-paper px-4 py-2 has-[:checked]:border-volta has-[:checked]:bg-teal-50">
              <input type="radio" name="experience" required value={v} checked={f.experience === v} onChange={() => set("experience", v)} className="size-5 accent-[#0047AB]" />
              <span><span className="font-semibold">{v}</span> <span className="text-ink-muted">{hint}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl font-semibold text-volta">How would you like to learn?</legend>
        <div className="grid gap-2">
          {FORMATS.map(([v, label, hint]) => (
            <label key={v} className="flex min-h-12 cursor-pointer items-center gap-3 rounded border border-line bg-paper px-4 py-2 has-[:checked]:border-volta has-[:checked]:bg-teal-50">
              <input type="radio" name="format" required value={v} checked={f.format === v} onChange={() => set("format", v)} className="size-5 accent-[#0047AB]" />
              <span><span className="font-semibold">{label}</span> {hint && <span className="text-ink-muted">{hint}</span>}</span>
            </label>
          ))}
        </div>

        {showDates && (
          <div className="mt-4 rounded border border-line p-4 sm:p-5">
            <p className="text-lg font-semibold">Preferred farm date</p>
            {sessions.length === 0 ? (
              <p className="mt-2 text-base leading-relaxed">No farm dates are open yet. We will contact you when ALS sets the first dates.</p>
            ) : (
              <div className="mt-3 grid gap-2" role="radiogroup" aria-label="Preferred farm date">
                {sessions.map((s) => (
                  <label
                    key={s.id}
                    className={`flex min-h-12 items-center gap-3 rounded border px-4 py-2 ${s.full ? "cursor-not-allowed border-line text-ink-muted" : "cursor-pointer border-line bg-paper has-[:checked]:border-volta has-[:checked]:bg-teal-50"}`}
                  >
                    <input type="radio" name="session" value={s.id} disabled={s.full} checked={f.sessionId === s.id} onChange={() => set("sessionId", s.id)} className="size-5 accent-[#0047AB]" />
                    <span>
                      <span className="font-semibold">{s.label}</span>, {s.location}
                      <span className="block text-sm">{s.full ? "Full" : `${s.seatsLeft} ${s.seatsLeft === 1 ? "place" : "places"} left`}</span>
                    </span>
                  </label>
                ))}
                <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded border border-line bg-paper px-4 py-2 has-[:checked]:border-volta has-[:checked]:bg-teal-50">
                  <input type="radio" name="session" value="" checked={f.sessionId === ""} onChange={() => set("sessionId", "")} className="size-5 accent-[#0047AB]" />
                  <span className="font-semibold">Any date, or I will decide later</span>
                </label>
              </div>
            )}
          </div>
        )}
      </fieldset>

      <div className="grid gap-1.5">
        <label htmlFor="a-source" className="text-base font-medium">How did you hear about ALS? (optional)</label>
        <select id="a-source" value={f.source} onChange={(e) => set("source", e.target.value)} className={selectCls}>
          <option value="">Choose</option>
          {SOURCES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <fieldset className="space-y-5 rounded border border-line bg-paper p-5 sm:p-6">
        <legend className="px-1 font-serif text-2xl font-semibold text-volta">Optional questions</legend>
        <p className="text-base leading-relaxed">
          You can skip these. ALS Academy puts women and persons with disabilities first, and your answers help us plan
          support, such as access on the farm. Only the ALS owner and trainers can see them. We share totals with
          funders, never names. <Link href="/privacy" className="font-semibold text-volta underline underline-offset-4">How we protect your data</Link>
        </p>
        <div className="grid gap-1.5">
          <label htmlFor="a-gender" className="text-base font-medium">Gender (optional)</label>
          <select id="a-gender" value={f.gender} onChange={(e) => set("gender", e.target.value)} className={selectCls}>
            <option value="">Skip this question</option>
            {GENDERS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <p id="a-dis-q" className="text-base font-medium">Do you have a disability or any access needs we should plan for? (optional)</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="a-dis-q">
            {([["", "Skip"], ["no", "No"], ["yes", "Yes"]] as const).map(([v, label]) => (
              <label key={label} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded border border-line px-4 has-[:checked]:border-volta has-[:checked]:bg-teal-50">
                <input type="radio" name="disability" checked={f.disabilityAnswer === v} onChange={() => set("disabilityAnswer", v)} className="size-5 accent-[#0047AB]" />
                {label}
              </label>
            ))}
          </div>
          {f.disabilityAnswer === "yes" && (
            <div className="grid gap-1.5 pt-2">
              <label htmlFor="a-dis-note" className="text-base font-medium">What would help you take part? (optional)</label>
              <Textarea id="a-dis-note" rows={3} value={f.disabilityNote} onChange={(e) => set("disabilityNote", e.target.value)} className="bg-sand text-base" />
            </div>
          )}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-start gap-3 text-base leading-relaxed">
        <input type="checkbox" required checked={f.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#0047AB]" />
        <span>
          I agree that ALS may keep my details to review my application and contact me about ALS Academy, as described in
          the <Link href="/privacy" className="font-semibold text-volta underline underline-offset-4">privacy policy</Link>.
        </span>
      </label>

      <input type="text" name="website" value="" readOnly hidden aria-hidden="true" tabIndex={-1} autoComplete="off" />
      <Turnstile onToken={setToken} />

      {error && (
        <p ref={errorRef} tabIndex={-1} role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className="h-12 w-full rounded bg-action px-8 text-base font-semibold text-white hover:bg-action-hover sm:w-auto">
        {busy ? "Sending" : "Register for ALS Academy"}
      </Button>
    </form>
  );
}
