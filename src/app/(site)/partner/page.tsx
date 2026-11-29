import type { Metadata } from "next";
import { ACADEMY, ALS, LEADERSHIP, PHOTOS } from "@/content/als";
import { PageHeader, Photo, Section, SectionHeading, TextLink, ToConfirm } from "@/components/site/primitives";
import EnquiryForm from "@/components/site/enquiry-form";

export const metadata: Metadata = {
  title: "Partner and invest",
  description:
    "Partner with Aquatic Link Solutions, a tilapia fingerling producer in Akuse, Ghana, where demand already exceeds supply. For investors, development partners, NGOs, buyers and research institutions.",
  alternates: { canonical: "/partner" },
};

// The investment and partnership case (CLAUDE.md section 3). Every claim on
// this page comes from ALS; what partnership would fund is still to confirm.

const CASE = [
  {
    title: "Demand is ahead of supply",
    text: "Fish farmers already want more ALS fingerlings than we can produce. Orders are scheduled by production cycle.",
  },
  {
    title: `More than ${ALS.yearsInBusiness} years in tilapia`,
    text: `Our General Manager has more than ${ALS.yearsInBusiness} years of experience in hatchery operations, feed and grow-out. The business has grown mainly by recommendation from farmer to farmer.`,
  },
  {
    title: "Women at the centre",
    text: `About ${ALS.womenClientsPercent}% of our clients are women. ${ACADEMY.name} puts women and persons with disabilities first.`,
  },
  {
    title: "A clear training target",
    text: `We aim to train more than ${ALS.trainingTarget.people.toLocaleString("en-GB")} people in ${ALS.trainingTarget.years} years, with progress reported from real records on our Impact page.`,
  },
];

const TYPES = [
  ["Investors", "Capital to grow fingerling production and grow-out."],
  ["Development partners", `Support for ${ACADEMY.name} and its training target, with reporting from real data.`],
  ["NGOs", "Reaching women, persons with disabilities and farming communities through training."],
  ["Buyers", "Regular orders for fingerlings or market-size tilapia, planned around production cycles."],
  ["Research institutions", "Studying tilapia farming with a working hatchery and cage farm."],
] as const;

export default function PartnerPage() {
  const ceo = LEADERSHIP[0];
  return (
    <>
      <PageHeader
        title="Partner with ALS"
        intro="We are looking for investors, development partners, NGOs, buyers and research institutions who want to grow tilapia farming in Ghana with us."
      />

      <div className="container-als">
        <Photo
          {...PHOTOS.harvest}
          alt="Market-size tilapia harvested from cages on the Volta River"
          placeholder="the cages on the Volta"
          priority
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="aspect-[4/3] sm:aspect-[21/9]"
        />
      </div>

      <Section labelledBy="case">
        <SectionHeading id="case" title="Why ALS" />
        <ol className="mx-auto grid max-w-5xl gap-x-12 gap-y-10 sm:grid-cols-2">
          {CASE.map((c, i) => (
            <li key={c.title} className="border-t-2 border-sea pt-5">
              <p className="tnum font-serif text-lg font-semibold text-sea" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-1 text-left text-2xl text-volta">{c.title}</h3>
              <p className="mt-3 text-lg leading-relaxed">{c.text}</p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-12 max-w-3xl text-lg leading-relaxed">
          ALS is led by {ceo.name}, {ceo.role.toLowerCase()}, whose background spans tilapia farming and more than 13
          years in public administration in Norway.{" "}
          <TextLink href="/about">Meet the team</TextLink>
        </p>
      </Section>

      <Section tone="paper" labelledBy="fund">
        <SectionHeading id="fund" title="What partnership would make possible" />
        <div className="mx-auto max-w-3xl">
          <ToConfirm block>
            what ALS would do with investment or funding, for example more hatchery capacity, more cages or training
            places, and the scale of support it is looking for
          </ToConfirm>
        </div>
      </Section>

      <Section labelledBy="types">
        <SectionHeading id="types" title="Ways to work with us" />
        <dl className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
          {TYPES.map(([t, d]) => (
            <div key={t} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <dt className="font-serif text-xl font-semibold text-volta">{t}</dt>
              <dd className="text-lg leading-relaxed">{d}</dd>
            </div>
          ))}
        </dl>
        <div className="mx-auto mt-10 max-w-3xl space-y-4 text-lg leading-relaxed">
          <p>
            <strong>Company profile.</strong> <ToConfirm>company profile PDF from ALS, to download here</ToConfirm>{" "}
            Until then, ask for it at <TextLink href={`mailto:${ALS.email}?subject=Company%20profile`}>{ALS.email}</TextLink>.
          </p>
          <p>
            <strong>Current partners.</strong> <ToConfirm>partners ALS can name publicly</ToConfirm>
          </p>
        </div>
      </Section>

      <Section tone="paper" labelledBy="enquiry">
        <SectionHeading
          id="enquiry"
          title="Start a conversation"
          lead={`Tell us who you are and what you have in mind. You can also call ${ALS.phone} or ${ALS.phoneNorway}.`}
        />
        <div className="mx-auto max-w-3xl">
          <EnquiryForm kind="partnership" />
        </div>
      </Section>
    </>
  );
}
