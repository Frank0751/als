import type { Metadata } from "next";
import { ALS, telHref, waHref } from "@/content/als";
import { ButtonLink, PageHeader, Section, SectionHeading, TextLink, ToConfirm } from "@/components/site/primitives";
import EnquiryForm from "@/components/site/enquiry-form";
import FarmMap from "@/components/site/farm-map";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Call or WhatsApp Aquatic Link Solutions on +233 54 649 3694, email aquaticlinksolutions@gmail.com, or visit the farm at VRA junction, Power House Street, Akuse.",
  alternates: { canonical: "/contact" },
};

// Phone, WhatsApp, email, postal address, farm map, contact form (CLAUDE.md section 3).

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact ALS"
        intro="WhatsApp is the quickest way to reach us. You can also call, email, or send the form below."
      >
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={waHref(ALS.phone, "Hello Aquatic Link Solutions!")} variant="whatsapp">
            WhatsApp {ALS.phone}
          </ButtonLink>
          <ButtonLink href={telHref(ALS.phone)} variant="secondary">
            Call {ALS.phone}
          </ButtonLink>
        </div>
      </PageHeader>

      <Section tone="paper" labelledBy="details">
        <h2 id="details" className="sr-only">
          Contact details and location
        </h2>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <dl className="space-y-7 text-lg">
            <div>
              <dt className="font-serif text-xl font-semibold text-volta">Phone and WhatsApp, Ghana</dt>
              <dd className="mt-1">
                <TextLink href={telHref(ALS.phone)} standalone>{ALS.phone}</TextLink>
              </dd>
            </div>
            <div>
              <dt className="font-serif text-xl font-semibold text-volta">Phone, Norway</dt>
              <dd className="mt-1">
                <TextLink href={telHref(ALS.phoneNorway)} standalone>{ALS.phoneNorway}</TextLink>
                <span className="mt-2 block text-base text-ink-muted">
                  <ToConfirm>whose line this is and whether it takes WhatsApp</ToConfirm>
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-serif text-xl font-semibold text-volta">Email</dt>
              <dd className="mt-1 break-all">
                <TextLink href={`mailto:${ALS.email}`} standalone>{ALS.email}</TextLink>
              </dd>
            </div>
            <div>
              <dt className="font-serif text-xl font-semibold text-volta">The farm</dt>
              <dd className="mt-1 leading-relaxed">
                {ALS.street}, {ALS.region}, {ALS.country}
                <span className="mt-2 block text-base">
                  <ToConfirm>visiting days and hours</ToConfirm>
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-serif text-xl font-semibold text-volta">Postal address</dt>
              <dd className="mt-1">{ALS.postal}</dd>
            </div>
          </dl>

          <div>
            <FarmMap lat={ALS.map.lat} lng={ALS.map.lng} label={`ALS farm, ${ALS.street}`} />
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
              <TextLink href={ALS.map.directions} standalone>
                Directions in Google Maps
              </TextLink>
              <TextLink href={ALS.map.listing} standalone>
                ALS on Google Maps
              </TextLink>
            </div>
          </div>
        </div>
      </Section>

      <Section labelledBy="message">
        <SectionHeading id="message" title="Send us a message" lead="We reply by email, phone or WhatsApp, whichever you give us." />
        <div className="mx-auto max-w-3xl">
          <EnquiryForm kind="contact" />
        </div>
      </Section>
    </>
  );
}
