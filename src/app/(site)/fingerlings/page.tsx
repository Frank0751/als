import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ALS, PHOTOS, waHref } from "@/content/als";
import { ghs } from "@/lib/als/format";
import type { PriceTier } from "@/lib/als/types";
import { ButtonLink, PageHeader, Photo, Section, SectionHeading, ToConfirm } from "@/components/site/primitives";
import FingerlingRequest, { type FingerlingSize } from "@/components/site/fingerling-request";
import QuoteRequest from "@/components/site/quote-request";

export const metadata: Metadata = {
  title: "Tilapia fingerlings",
  description:
    "Tilapia fingerling sizes, availability by production cycle, stocking guidance for ponds and cages, and how to send an order request to ALS on WhatsApp.",
  alternates: { canonical: "/fingerlings" },
};

// Availability changes in the admin portal, so this page is rendered per request.
export const dynamic = "force-dynamic";

// This is often the first page a farmer sees, from a link a friend shared on
// WhatsApp, so it has to stand on its own (user flow, "Lessons").

const STATUS: Record<string, { label: string; tone: string }> = {
  AVAILABLE: { label: "Available", tone: "border-volta text-volta" },
  LIMITED: { label: "Limited", tone: "border-gold-ink text-gold-ink" },
  FULLY_BOOKED: { label: "Fully booked", tone: "border-ink-muted text-ink-muted" },
  NEXT_CYCLE: { label: "Taking requests for next cycle", tone: "border-ink-muted text-ink-muted" },
};

const STEPS = [
  ["Choose a size and quantity", "Add it to your request list. Add equipment from the marketplace too if you need it."],
  ["Add your details", "Your name, phone number, farm pickup or delivery, and the date you want. No account is needed."],
  ["Send it on WhatsApp", "One tap opens WhatsApp with your request written out. It is saved with ALS at that moment, with a reference number, even if the message does not go through."],
  ["ALS confirms", "We confirm availability, price and date on WhatsApp or by phone. Payment is agreed directly with ALS staff, never on this site."],
] as const;

function parseTiers(raw: string | null): PriceTier[] | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PriceTier[];
  } catch {
    return null;
  }
}

export default async function FingerlingsPage() {
  const [products, nextOpen] = await Promise.all([
    db.product.findMany({ where: { kind: "FINGERLING", active: true }, orderBy: { price: "asc" } }),
    db.collectionDate.findFirst({
      where: { isOpen: true, date: { gte: new Date().toISOString().slice(0, 10) } },
      orderBy: { date: "asc" },
    }),
  ]);

  const sizes: (FingerlingSize & { spec: string | null; description: string })[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    unit: p.unit,
    price: p.price,
    priceTiers: parseTiers(p.priceTiers),
    availability: p.availability,
    availabilityNote: p.availabilityNote,
    spec: p.spec,
    description: p.description,
  }));

  return (
    <>
      <PageHeader
        title="Tilapia fingerlings"
        intro={`Young tilapia past the fry stage, bred and graded at our hatchery in ${ALS.town} and ready to stock in ponds and cages. We have supplied fish farmers for more than ${ALS.yearsInBusiness} years.`}
      >
        <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed">
          Demand is higher than we can supply, so orders are scheduled by production cycle. Each size below shows
          whether it can be booked now.
        </p>
      </PageHeader>

      <Section tone="paper" labelledBy="sizes">
        <SectionHeading id="sizes" title="Sizes and availability" />
        <div className="mx-auto mb-8 max-w-3xl text-base">
          <ToConfirm block>
            the sizes ALS sells, their weight or length, and the price per fingerling. The sizes and prices below are
            sample data from the prototype.
          </ToConfirm>
        </div>

        {sizes.length === 0 ? (
          <p className="text-center text-lg">
            No sizes are listed yet. Message us on WhatsApp to ask what is available.
          </p>
        ) : (
          <ol className="mx-auto max-w-4xl divide-y divide-line border-y border-line">
            {sizes.map((s) => {
              const status = STATUS[s.availability] ?? STATUS.AVAILABLE;
              const note = s.availability === "FULLY_BOOKED" || s.availability === "NEXT_CYCLE" ? s.availabilityNote : null;
              return (
                <li key={s.id} className="grid gap-6 py-8 md:grid-cols-[1fr_1.1fr] md:gap-10">
                  <div>
                    <h3 className="text-left text-2xl text-volta">{s.name}</h3>
                    <p className="mt-2">
                      <span className={`inline-block rounded-sm border px-2 py-0.5 text-sm font-semibold ${status.tone}`}>
                        {status.label}
                      </span>
                      {note && <span className="ml-2 text-base text-ink-muted">{note}</span>}
                    </p>
                    {s.spec && <p className="mt-3 text-base leading-relaxed">{s.spec}</p>}
                    <p className="tnum mt-3 text-lg">
                      <strong>{ghs(s.price)}</strong> per {s.unit}
                      {s.priceTiers && s.priceTiers.length > 0 && (
                        <span className="text-base text-ink-muted">
                          , less for larger orders (
                          {s.priceTiers
                            .slice()
                            .sort((a, b) => a.minQty - b.minQty)
                            .map((t) => `${t.minQty.toLocaleString("en-GB")}+ at ${ghs(t.price)}`)
                            .join(", ")}
                          )
                        </span>
                      )}
                    </p>
                  </div>
                  <FingerlingRequest size={s} nextDate={nextOpen?.date ?? null} />
                </li>
              );
            })}
          </ol>
        )}
      </Section>

      <Section labelledBy="how">
        <SectionHeading id="how" title="How ordering works" lead="Nothing is paid on this website." />
        <ol className="mx-auto max-w-3xl">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-6 last:border-b-0">
              <span className="tnum font-serif text-3xl font-semibold text-volta" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="text-left text-xl">{title}</h3>
                <p className="mt-2 text-lg leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="paper" labelledBy="stocking">
        <SectionHeading
          id="stocking"
          title="Stocking your pond or cage"
          lead="How fingerlings are handled in their first days affects how many survive to harvest."
        />
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div className="space-y-8">
            <div>
              <h3 className="text-left text-2xl text-volta">In ponds</h3>
              <div className="mt-3 text-base">
                <ToConfirm block>ALS stocking guidance for ponds: size to stock, how many per square metre, and how to settle the fish on arrival</ToConfirm>
              </div>
            </div>
            <div>
              <h3 className="text-left text-2xl text-volta">In cages</h3>
              <div className="mt-3 text-base">
                <ToConfirm block>ALS stocking guidance for cages: size to stock, how many per cubic metre, and handling on the water</ToConfirm>
              </div>
            </div>
          </div>
          <Photo
            {...PHOTOS.fingerlings}
            alt="Fingerlings being moved by hand into a basket"
            placeholder="fingerlings being stocked"
            sizes="(min-width: 1024px) 460px, 100vw"
            className="aspect-[4/3]"
          />
        </div>
      </Section>

      <Section labelledBy="large">
        <SectionHeading
          id="large"
          title="Stocking a large farm?"
          lead="For large orders, tell us what you need and we will reply with a quote and a date."
        />
        <div className="mx-auto max-w-3xl space-y-6">
          <p className="text-center text-base">
            <ToConfirm>the quantity at which ALS prefers a quote request to the request list</ToConfirm>
          </p>
          <QuoteRequest />
        </div>
      </Section>

      <Section tone="volta" labelledBy="ask">
        <SectionHeading
          id="ask"
          tone="dark"
          title="Not sure which size to stock?"
          lead="Ask us on WhatsApp before you order. Tell us your pond or cage and we will suggest a size."
        />
        <div className="flex justify-center">
          <ButtonLink href={waHref(ALS.phone, "Hello ALS, I have a question about fingerlings.")} variant="whatsapp">
            Ask on WhatsApp
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
