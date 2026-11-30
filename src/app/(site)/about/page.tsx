import type { Metadata } from "next";
import { ALS, LEADERSHIP, PHOTOS } from "@/content/als";
import { ButtonLink, PageHeader, Photo, Section, SectionHeading, ToConfirm } from "@/components/site/primitives";

export const metadata: Metadata = {
  title: "About ALS",
  description:
    "Aquatic Link Solutions is a tilapia fingerling producer in Akuse, Eastern Region, Ghana, with cage grow-out on the Volta River and free fish farming training.",
  alternates: { canonical: "/about" },
};

// Story, mission, team, values and registration (CLAUDE.md section 3).
// Leadership supplied 29 Nov 2026; mission, vision and values 30 Nov. Story and registration are due from ALS on 7 Dec.

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Aquatic Link Solutions"
        intro={`A tilapia business in ${ALS.town}, ${ALS.region}, producing fingerlings for fish farmers for more than ${ALS.yearsInBusiness} years.`}
      />

      <div className="container-als">
        <Photo
          {...PHOTOS.ponds}
          alt="Fish ponds at the ALS farm in Akuse"
          placeholder="the farm"
          priority
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="aspect-[4/3] sm:aspect-[21/9]"
        />
      </div>

      <Section labelledBy="story">
        <div className="mx-auto max-w-3xl">
          <h2 id="story" className="text-3xl text-volta sm:text-4xl">
            How ALS started
          </h2>
          <div className="mt-8 space-y-5 text-lg leading-relaxed">
            <ToConfirm block>
              when and how ALS started, who founded it, and how it grew from its first ponds to the hatchery and the
              cages on the Volta
            </ToConfirm>
            <p>
              Today ALS has three parts. The hatchery breeds and grades tilapia fingerlings and sells them to fish
              farmers. Our own cages on the Volta River raise tilapia to market size. The training programme teaches
              fish farming, free of charge, with a focus on women and persons with disabilities.
            </p>
            <p>
              Most of our customers come to us because another farmer recommended us. About {ALS.womenClientsPercent}%
              of them are women.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="volta" labelledBy="mission">
        <h2 id="mission" className="sr-only">
          Mission and vision
        </h2>
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h3 className="text-left text-xl font-semibold text-gold-soft">Our mission</h3>
            <p className="mt-4 font-serif text-2xl leading-snug text-sand sm:text-3xl">{ALS.mission}</p>
          </div>
          <div className="border-t border-gold-soft/40 pt-10 md:border-l md:border-t-0 md:pl-16 md:pt-0">
            <h3 className="text-left text-xl font-semibold text-gold-soft">Our vision</h3>
            <p className="mt-4 font-serif text-2xl leading-snug text-sand sm:text-3xl">{ALS.vision}</p>
          </div>
        </div>
      </Section>

      <Section labelledBy="team">
        <SectionHeading id="team" title="The people who run ALS" />
        <ul className="mx-auto max-w-4xl divide-y divide-line border-y border-line">
          {LEADERSHIP.map((p) => (
            <li key={p.name} className="grid gap-6 py-10 sm:grid-cols-[11rem_1fr] sm:gap-10">
              <div
                className="flex aspect-[4/5] w-40 items-center justify-center rounded border border-dashed border-gold-ink/60 bg-amber-50 p-3 text-center text-sm font-medium text-gold-ink sm:w-full"
                role="img"
                aria-label={`Photo of ${p.name} to come`}
              >
                [TO CONFIRM: photo of {p.name.split(" ")[0]}]
              </div>
              <div>
                <h3 className="text-left text-2xl text-volta">{p.name}</h3>
                <p className="mt-1 text-lg font-semibold text-sea">{p.role}</p>
                <div className="mt-4 space-y-3 text-lg leading-relaxed">
                  {p.bio.map((para) => (
                    <p key={para.slice(0, 24)}>{para}</p>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="paper" labelledBy="values">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-2">
          <div>
            <h2 id="values" className="text-3xl text-volta lg:text-left">
              Our values
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-x-8 border-t border-line">
              {ALS.values.map((v) => (
                <li key={v} className="border-b border-line py-4 font-serif text-2xl font-semibold text-volta">
                  {v}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl text-volta lg:text-left">Registration</h2>
            <dl className="mt-6 space-y-4 text-lg leading-relaxed">
              <div>
                <dt className="font-semibold">Business name</dt>
                <dd>{ALS.name} (ALS)</dd>
              </div>
              <div>
                <dt className="font-semibold">Location</dt>
                <dd>{ALS.location}</dd>
              </div>
              <div>
                <dt className="font-semibold">Postal address</dt>
                <dd>{ALS.postal}</dd>
              </div>
              <div>
                <dt className="font-semibold">Registration</dt>
                <dd>
                  <ToConfirm>registration number and date, as ALS is happy to show publicly</ToConfirm>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Section>

      <Section labelledBy="next">
        <h2 id="next" className="text-3xl text-volta sm:text-4xl">
          See the farm, or work with us
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/operations" variant="secondary">
            Our operations
          </ButtonLink>
          <ButtonLink href="/partner">Partner with ALS</ButtonLink>
        </div>
      </Section>
    </>
  );
}
