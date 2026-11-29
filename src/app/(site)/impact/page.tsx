import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ACADEMY, ALS, PHOTOS } from "@/content/als";
import { ButtonLink, PageHeader, Photo, Section, SectionHeading, ToConfirm } from "@/components/site/primitives";

export const metadata: Metadata = {
  title: "Impact",
  description:
    "Who Aquatic Link Solutions serves, and live progress toward training more than 1,000 people in fish farming in four years.",
  alternates: { canonical: "/impact" },
};

// Counts come from the database on every request (CLAUDE.md section 3:
// "a TARGET with live progress from real data"). Applications are not shown
// as people trained; completions are counted once the learning portal exists.
export const dynamic = "force-dynamic";

async function counts() {
  try {
    const [applicants, accepted] = await Promise.all([
      db.trainingApplication.count(),
      db.trainingApplication.count({ where: { status: { in: ["ACCEPTED_FARM", "ACCEPTED_ONLINE"] } } }),
    ]);
    return { applicants, accepted };
  } catch {
    return null;
  }
}

export default async function ImpactPage() {
  const c = await counts();
  const target = ALS.trainingTarget;

  return (
    <>
      <PageHeader
        title="Our impact"
        intro="Who we serve, and how we are doing against the targets we have set. Every figure here is supplied by ALS or counted from our records."
      />

      <section aria-labelledby="serve" className="section-y">
        <div className="container-als grid items-center gap-10 lg:grid-cols-12">
          <p className="tnum text-center font-serif text-[6.5rem] font-semibold leading-none text-volta sm:text-[9rem] lg:col-span-5">
            {ALS.womenClientsPercent}%
            <span className="mt-3 block font-sans text-lg font-semibold text-ink-muted sm:text-xl">of our clients are women</span>
          </p>
          <div className="lg:col-span-7">
            <h2 id="serve" className="text-3xl leading-tight text-volta sm:text-4xl lg:text-left">
              Who we serve
            </h2>
            <p className="mt-5 text-lg leading-relaxed">
              Our customers are fish farmers who stock ponds and cages with ALS fingerlings. Most come to us on the
              recommendation of another farmer, and about {ALS.womenClientsPercent}% of them are women.
            </p>
            <p className="mt-4 text-base">
              <ToConfirm>how many farmers ALS has supplied, and the regions they farm in</ToConfirm>
            </p>
          </div>
        </div>
      </section>

      <Section tone="volta" labelledBy="target">
        <SectionHeading
          id="target"
          tone="dark"
          title={`Target: ${target.people.toLocaleString("en-GB")} people trained in ${target.years} years`}
          lead={`${ACADEMY.name} puts women and persons with disabilities first. This is a target, and the counts below show where we are.`}
        />
        {c ? (
          <dl className="tnum mx-auto grid max-w-4xl gap-8 text-center sm:grid-cols-3">
            <div className="border-t border-gold-soft/60 pt-5">
              <dt className="text-base text-teal-100">Registered interest</dt>
              <dd className="mt-2 font-serif text-5xl font-semibold text-sand">{c.applicants.toLocaleString("en-GB")}</dd>
            </div>
            <div className="border-t border-gold-soft/60 pt-5">
              <dt className="text-base text-teal-100">Accepted into training</dt>
              <dd className="mt-2 font-serif text-5xl font-semibold text-sand">{c.accepted.toLocaleString("en-GB")}</dd>
            </div>
            <div className="border-t border-gold-soft/60 pt-5">
              <dt className="text-base text-teal-100">Completed training</dt>
              <dd className="mt-2 text-lg leading-snug text-sand">Counted once the first course runs</dd>
            </div>
          </dl>
        ) : (
          <p className="text-center text-lg text-sand">The live counts could not be loaded just now. Please try again later.</p>
        )}
        <div className="mx-auto mt-10 max-w-3xl text-base">
          <ToConfirm block>
            people ALS has trained before this website, to include in the count. The figures above currently include
            demo data from the prototype.
          </ToConfirm>
        </div>
      </Section>

      <Section labelledBy="beyond">
        <SectionHeading id="beyond" title="Beyond the farm gate" />
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <dl className="space-y-8 text-lg leading-relaxed">
            <div>
              <dt className="font-serif text-2xl font-semibold text-volta">Jobs</dt>
              <dd className="mt-2">
                <ToConfirm>people employed by ALS, full and part time</ToConfirm>
              </dd>
            </div>
            <div>
              <dt className="font-serif text-2xl font-semibold text-volta">Community</dt>
              <dd className="mt-2">
                <ToConfirm>community work ALS does in and around Akuse</ToConfirm>
              </dd>
            </div>
            <div>
              <dt className="font-serif text-2xl font-semibold text-volta">Ghana&apos;s aquaculture</dt>
              <dd className="mt-2">
                ALS works toward food security, jobs and sustainable aquaculture in Ghana.{" "}
                <ToConfirm>a figure for ALS&apos;s contribution, with its source</ToConfirm>
              </dd>
            </div>
          </dl>
          <Photo
            {...PHOTOS.women}
            alt="Women fish farmers at the water's edge with a catch of tilapia"
            placeholder="ALS clients or trainees"
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[4/3]"
          />
        </div>
      </Section>

      <Section tone="paper" labelledBy="help">
        <h2 id="help" className="text-3xl text-volta sm:text-4xl">
          Help us reach the target
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/partner">Partner with ALS</ButtonLink>
          <ButtonLink href="/training" variant="secondary">
            About {ACADEMY.name}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
