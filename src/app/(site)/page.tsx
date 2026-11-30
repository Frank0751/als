import Link from "next/link";
import { ACADEMY, ALS, PHOTOS } from "@/content/als";
import { ButtonLink, Photo, Section, SectionHeading, TextLink } from "@/components/site/primitives";
import { Split, SplitTitle } from "@/components/site/split";
import { getPublishedPosts, postDate } from "@/lib/als/posts";

// Home (CLAUDE.md section 3). Written for two readers at once: an investor
// deciding in 30 seconds whether ALS is serious, and a farmer on a phone
// looking for fingerlings or training. Investors and partners come first.
// Latest blog posts join this page once the blog has posts (M4).

const PARTNER_TYPES = ["Investors", "Development partners", "NGOs", "Buyers", "Research institutions"];

// The latest posts change when ALS publishes, so render per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const latest = await getPublishedPosts({ take: 3 });
  return (
    <>
      <header className="container-als pb-10 pt-12 sm:pb-14 sm:pt-20">
        <h1 className="mx-auto max-w-4xl text-4xl leading-[1.08] text-volta sm:text-6xl">
          Tilapia fingerlings from Akuse, raised for farmers across Ghana
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-relaxed text-ink-muted sm:text-xl">
          {ALS.name} breeds tilapia fingerlings for fish farmers, grows tilapia to market size in cages on the
          Volta River, and is opening ALS Academy to train people in fish farming, free of charge.
        </p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/partner">Partner with ALS</ButtonLink>
        </div>
        <p className="mt-6 text-center text-base leading-relaxed text-ink">
          Farming fish? <TextLink href="/fingerlings">See fingerling availability</TextLink>.{" "}
          <span className="whitespace-nowrap">
            Want to learn? <TextLink href="/training">About ALS Academy</TextLink>.
          </span>
        </p>
      </header>

      <div className="container-als">
        <Photo
          {...PHOTOS.women}
          alt="Women fish farmers holding a net of tilapia at the water's edge"
          placeholder="women farmers at work"
          priority
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="aspect-[4/3] sm:aspect-[21/9]"
        />
      </div>

      {/* One strong figure, supplied by ALS */}
      <section aria-labelledby="track-record" className="section-y">
        <div className="container-als grid items-center gap-8 lg:grid-cols-12">
          <p className="tnum text-center font-serif text-[6.5rem] font-semibold leading-none text-volta sm:text-[9rem] lg:col-span-5">
            {ALS.yearsInBusiness}+
            <span className="mt-3 block font-sans text-lg font-semibold tracking-normal text-ink-muted sm:text-xl">
              years producing fingerlings
            </span>
          </p>
          <div className="lg:col-span-7">
            <h2 id="track-record" className="text-3xl leading-tight text-volta sm:text-4xl lg:text-left">
              A farm that grows by recommendation
            </h2>
            <p className="mt-5 text-lg leading-relaxed">
              For more than {ALS.yearsInBusiness} years, fish farmers have stocked their ponds and cages with ALS
              fingerlings and told others to do the same. About {ALS.womenClientsPercent}% of our clients are women.
            </p>
            <p className="mt-4 text-lg leading-relaxed">
              Demand for our fingerlings is already higher than we can supply, so orders are scheduled by production
              cycle. Growing that supply is the work we are inviting partners into.
            </p>
          </div>
        </div>
      </section>

      <Section tone="paper" labelledBy="operation">
        <SectionHeading
          id="operation"
          title="From the hatchery to the Volta"
          lead="Two parts of one business: fingerlings for other farmers, and our own fish grown out in cages."
        />
        <div className="space-y-16 sm:space-y-24">
          <Split
            media={
              <Photo
                {...PHOTOS.fingerlings}
                alt="Young tilapia fingerlings in a hand, ready for stocking"
                placeholder="fingerlings at the hatchery"
                sizes="(min-width: 1024px) 640px, 100vw"
                className="aspect-[3/2]"
              />
            }
          >
            <SplitTitle>Fingerlings, our main business</SplitTitle>
            <p className="mt-4 text-lg leading-relaxed">
              Fingerlings are young fish past the fry stage, ready to stock in ponds and cages and raise to market
              size. We breed and grade them at our hatchery in {ALS.town} and sell them to farmers.
            </p>
            <p className="mt-4">
              <TextLink href="/fingerlings" standalone>Sizes, stocking advice and availability</TextLink>
            </p>
          </Split>

          <Split
            reverse
            media={
              <Photo
                {...PHOTOS.harvest}
                alt="Market-size tilapia harvested from a cage on the Volta River"
                placeholder="cage harvest on the Volta"
                sizes="(min-width: 1024px) 640px, 100vw"
                className="aspect-[3/2]"
              />
            }
          >
            <SplitTitle>Grow-out in cages on the Volta River</SplitTitle>
            <p className="mt-4 text-lg leading-relaxed">
              We also raise tilapia from fingerling to market size in cages on the Volta River, the same journey our
              customers take with the fingerlings they buy.
            </p>
            <p className="mt-4">
              <TextLink href="/operations" standalone>How the farm works</TextLink>
            </p>
          </Split>
        </div>
      </Section>

      <Section labelledBy="training">
        <Split
          media={
            <Photo
              {...PHOTOS.training}
              alt="A trainer showing a group of farmers how to handle tilapia beside a pond"
              placeholder="a training session"
              sizes="(min-width: 1024px) 640px, 100vw"
              className="aspect-[3/2]"
            />
          }
        >
          <h2 id="training" className="text-3xl leading-tight text-volta sm:text-4xl lg:text-left">
            {ACADEMY.name}: training across the value chain
          </h2>
          <p className="mt-3 text-base font-semibold text-sea">{ACADEMY.status}</p>
          <p className="mt-4 text-lg leading-relaxed">
            {ACADEMY.intro} Training will be free, on the farm in {ALS.town} and online, with captions on every video.
          </p>
          <p className="mt-4 text-lg leading-relaxed">
            Our target is to train more than {ALS.trainingTarget.people.toLocaleString("en-GB")} people in{" "}
            {ALS.trainingTarget.years} years.{" "}
            <Link href="/impact" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
              Progress so far
            </Link>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/training/apply">Register your interest</ButtonLink>
            <ButtonLink href="/training" variant="secondary">
              About the Academy
            </ButtonLink>
          </div>
        </Split>
      </Section>

      {latest.length > 0 && (
        <Section tone="paper" labelledBy="latest">
          <SectionHeading id="latest" title="From the blog" />
          <ul className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
            {latest.map((p) => (
              <li key={p.id} className="py-6">
                <p className="text-base font-semibold text-sea">{p.category}</p>
                <Link href={`/blog/${p.slug}`} className="mt-1 block text-2xl font-semibold leading-snug text-volta hover:underline">
                  {p.title}
                </Link>
                <p className="mt-2 text-lg leading-relaxed">{p.excerpt}</p>
                <p className="mt-2 text-base text-ink-muted">{postDate(p.publishAt)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center">
            <TextLink href="/blog" standalone>
              All articles
            </TextLink>
          </p>
        </Section>
      )}

      <Section tone="volta" labelledBy="partners">
        <SectionHeading
          id="partners"
          tone="dark"
          title="Grow Ghana's fingerling supply with us"
          lead="We are looking for partners who want more farmers stocked with good fingerlings, and more people trained to raise them."
        />
        <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-3 text-lg text-sand">
          {PARTNER_TYPES.map((t) => (
            <li key={t} className="border-b border-sky/60 pb-1">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-10 flex justify-center">
          <ButtonLink href="/partner">The case for partnering with ALS</ButtonLink>
        </div>
      </Section>
    </>
  );
}
