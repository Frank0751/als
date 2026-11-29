import type { Metadata } from "next";
import { ACADEMY, ALS, PHOTOS } from "@/content/als";
import { ButtonLink, PageHeader, Photo, Section, SectionHeading, ToConfirm } from "@/components/site/primitives";
import { Split } from "@/components/site/split";
import { getOpenSessions, sessionDates } from "@/lib/als/sessions";

export const metadata: Metadata = {
  title: "ALS Academy: fish farming training",
  description:
    "ALS Academy: inclusive aquaculture training for women, persons with disabilities and everyone who wants to farm fish, on the farm in Akuse and online. Coming soon.",
  alternates: { canonical: "/training" },
};

// The training programme, named ALS Academy by ALS (29 Nov 2026). Enrolment
// has not opened, so this page explains the programme and takes registrations
// through the application form. On-farm dates come from the admin portal.

export const dynamic = "force-dynamic";

const FORMATS = [
  {
    title: "On the farm",
    text: `Practical sessions at our farm in ${ALS.town}, working with fish in the ponds and at the hatchery.`,
  },
  {
    title: "Online",
    text: "Video lessons on this website for people who cannot travel, each with captions and written notes, made to work on a low-cost phone.",
  },
] as const;

export default async function TrainingPage() {
  const sessions = await getOpenSessions();
  return (
    <>
      <PageHeader title={ACADEMY.name} intro={`${ACADEMY.title}, for women, persons with disabilities and everyone who wants to farm fish. ${ACADEMY.free}`}>
        <p className="mt-6 text-center">
          <span className="inline-block rounded-sm border border-volta px-3 py-1 text-base font-semibold text-volta">
            {ACADEMY.status}
          </span>
        </p>
      </PageHeader>

      <Section tone="paper" labelledBy="mission">
        <Split
          media={
            <Photo
              {...PHOTOS.training}
              alt="A trainer working with a group of women beside a fish pond"
              placeholder="an ALS training session"
              priority
              sizes="(min-width: 1024px) 640px, 100vw"
              className="aspect-[3/2]"
            />
          }
        >
          <h2 id="mission" className="text-3xl leading-tight text-volta lg:text-left">
            Who the Academy is for
          </h2>
          <p className="mt-5 text-lg leading-relaxed">{ACADEMY.intro}</p>
          <p className="mt-4 text-lg leading-relaxed">{ACADEMY.aim}</p>
        </Split>
      </Section>

      <Section labelledBy="topics">
        <SectionHeading
          id="topics"
          title="What you will learn"
          lead="In-depth knowledge and practical skills across the aquaculture value chain."
        />
        <ol className="mx-auto max-w-3xl">
          {ACADEMY.topics.map((t, i) => (
            <li key={t} className="grid grid-cols-[3rem_1fr] items-baseline gap-4 border-b border-line py-5 last:border-b-0">
              <span className="tnum font-serif text-2xl font-semibold text-sea" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-xl">{t}</span>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed">{ACADEMY.marketing}</p>
      </Section>

      <Section tone="paper" labelledBy="formats">
        <SectionHeading id="formats" title="Two ways to learn" />
        <dl className="mx-auto grid max-w-4xl gap-10 sm:grid-cols-2">
          {FORMATS.map((f) => (
            <div key={f.title} className="border-t-2 border-sea pt-5">
              <dt className="font-serif text-2xl font-semibold text-volta">{f.title}</dt>
              <dd className="mt-3 text-lg leading-relaxed">{f.text}</dd>
            </div>
          ))}
        </dl>
        <div className="mx-auto mt-10 max-w-3xl text-base">
          <ToConfirm block>the outline of the first online course</ToConfirm>
        </div>
      </Section>

      <Section labelledBy="dates">
        <SectionHeading
          id="dates"
          title="Upcoming farm dates"
          lead="ALS sets the on-farm dates. Choose one when you register, or leave it open."
        />
        {sessions.length === 0 ? (
          <p className="mx-auto max-w-2xl text-center text-lg leading-relaxed">
            No farm dates are open yet. Register your interest and we will contact you when the first dates are set.
          </p>
        ) : (
          <ul className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
            {sessions.map((s) => (
              <li key={s.id} className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
                <div>
                  <p className="text-xl font-semibold text-volta">{sessionDates(s.startsOn, s.endsOn)}</p>
                  <p className="text-lg">{s.location}</p>
                </div>
                <p className="tnum text-lg font-semibold">
                  {s.full ? (
                    <span className="text-ink-muted">Full</span>
                  ) : (
                    `${s.seats - s.taken} ${s.seats - s.taken === 1 ? "place" : "places"} left`
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section tone="volta" labelledBy="vision">
        <div className="mx-auto max-w-3xl">
          <h2 id="vision" className="text-3xl text-sand sm:text-4xl">
            Our vision
          </h2>
          <p className="mt-8 text-center font-serif text-2xl leading-snug text-sand sm:text-3xl">{ACADEMY.vision}</p>
        </div>
      </Section>

      <Section labelledBy="interest">
        <SectionHeading
          id="interest"
          title="Be first to hear when enrolment opens"
          lead={`${ACADEMY.announce} Training is free. Register your interest now and we will contact you.`}
        />
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/training/apply">Register your interest</ButtonLink>
          <ButtonLink href="/partner" variant="secondary">
            Support the Academy
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
