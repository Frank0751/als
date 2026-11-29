import type { Metadata } from "next";
import { ACADEMY, ALS, telHref, waHref } from "@/content/als";
import { PageHeader, TextLink, ToConfirm } from "@/components/site/primitives";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "How ordering, delivery and ALS Academy training work at Aquatic Link Solutions in Akuse, Ghana.",
  alternates: { canonical: "/faqs" },
};

// Plain answers built only from facts ALS has supplied; unknowns are marked.

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "How do I order fingerlings or equipment?",
    a: (
      <>
        Choose a size or item and add it to your request list. Add your name, phone and whether you will pick up or want
        delivery, then press the button. Your request is saved with a reference number and WhatsApp opens with it written
        out. ALS confirms availability, price and date with you. <TextLink href="/fingerlings">See fingerlings</TextLink>.
      </>
    ),
  },
  {
    q: "How do I pay?",
    a: (
      <>
        Nothing is paid on this website. After ALS confirms your order, staff agree payment with you directly.{" "}
        <ToConfirm>the payment methods ALS accepts</ToConfirm>
      </>
    ),
  },
  {
    q: "Why is a size fully booked?",
    a: (
      <>
        Demand for our fingerlings is higher than we can produce, so orders are scheduled by production cycle. When a size
        is fully booked, the Fingerlings page shows the date it opens again, and you can ask to be told when it is ready.
      </>
    ),
  },
  {
    q: "Do you deliver?",
    a: (
      <>
        You can pick up at the farm in {ALS.town} or ask for delivery. ALS confirms the delivery cost with you.{" "}
        <ToConfirm>the areas ALS delivers to</ToConfirm>
      </>
    ),
  },
  {
    q: "What about a very large order?",
    a: (
      <>
        Send a quote request from the bottom of the <TextLink href="/fingerlings">Fingerlings page</TextLink> and we will
        reply with a price and a date.
      </>
    ),
  },
  {
    q: "Is ALS Academy training free?",
    a: (
      <>
        Yes. {ACADEMY.announce} <TextLink href="/training/apply">Register your interest</TextLink> and we will contact you.
      </>
    ),
  },
  {
    q: "Who can join ALS Academy?",
    a: (
      <>
        Everyone who wants to farm fish. Women and persons with disabilities come first. People who cannot travel to the
        farm will be able to learn through video lessons on this website, with captions on every video.
      </>
    ),
  },
  {
    q: "Can I visit the farm?",
    a: <ToConfirm>whether ALS welcomes visitors, and when</ToConfirm>,
  },
  {
    q: "How do I reach ALS?",
    a: (
      <>
        Call or WhatsApp <TextLink href={telHref(ALS.phone)}>{ALS.phone}</TextLink>, or{" "}
        <TextLink href={waHref(ALS.phone, "Hello Aquatic Link Solutions!")}>message us on WhatsApp</TextLink>. Email{" "}
        <TextLink href={`mailto:${ALS.email}`}>{ALS.email}</TextLink>. In Norway, call {ALS.phoneNorway}.
      </>
    ),
  },
];

// FAQPage structured data is added once ALS has confirmed the answers (M5 SEO pass).
export default function FaqsPage() {
  return (
    <>
      <PageHeader title="Questions and answers" intro="About ordering, delivery and ALS Academy. Ask us on WhatsApp if your question is not here." />
      <div className="container-als max-w-3xl pb-24">
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 text-xl font-semibold text-volta">
                {f.q}
                <span aria-hidden="true" className="text-2xl leading-none transition-transform group-open:rotate-45 motion-reduce:transition-none">
                  +
                </span>
              </summary>
              <div className="pb-5 text-lg leading-relaxed">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
