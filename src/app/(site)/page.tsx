import Link from "next/link";
import Image from "next/image";
import { ACADEMY, ALS, PHOTOS } from "@/content/als";
import { ButtonLink, Photo, Section, SectionHeading, TextLink } from "@/components/site/primitives";
import { Split, SplitTitle } from "@/components/site/split";
import { getPublishedPosts, postDate } from "@/lib/als/posts";

// Home (CLAUDE.md section 3). Written for two readers at once: an investor
// deciding in 30 seconds whether ALS is serious, and a farmer on a phone
// looking for fingerlings or training. Investors and partners come first.
// Latest blog posts join this page once the blog has posts (M4).
//
// Hero redesign (30 Nov 2026), based on Frank's reference shots: a full-bleed
// underwater photo, one giant headline word with a tilapia breaking through
// it, and a white facts card overlapping the bottom edge. The facts on the
// card are the three numbers ALS has confirmed (see src/content/als.ts).

const PARTNER_TYPES = ["Investors", "Development partners", "NGOs", "Buyers", "Research institutions"];

// The facts card reads from the one place ALS numbers live, so updates stay
// in sync everywhere on the site.
const HERO_FACTS = [
  { value: `${ALS.yearsInBusiness}+`, label: "years producing fingerlings" },
  { value: `${ALS.womenClientsPercent}%`, label: "of our clients are women" },
  {
    value: `${ALS.trainingTarget.people.toLocaleString("en-GB")}+`,
    label: `people to train in ${ALS.trainingTarget.years} years, free of charge`,
  },
];

// The latest posts change when ALS publishes, so render per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const latest = await getPublishedPosts({ take: 3 });
  return (
    <>
      {/* Hero. One photo, one giant word, two paths: partner (investor) or
          fingerlings (farmer). The scrim is flat, not a gradient — it exists
          for AA contrast over the photo, not as decoration. */}
      <header className="relative isolate overflow-hidden bg-volta-night text-white">
        <Image
          src="/images/hero-underwater.jpg"
          alt=""
          width={2400}
          height={1600}
          priority
          fetchPriority="high"
          sizes="100vw"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-volta-night/60" />

        <div className="container-als pb-24 pt-16 text-center sm:pb-32 sm:pt-24">
          <h1 className="mx-auto max-w-5xl">
            <span className="block text-7xl font-semibold leading-[0.95] tracking-tight sm:text-8xl lg:text-[8.5rem]">
              Tilapia
            </span>
            <span className="mt-4 block text-2xl font-medium leading-snug text-sky sm:mt-5 sm:text-3xl lg:text-4xl">
              fingerlings from Akuse, raised for farmers across Ghana
            </span>
          </h1>

          {/* The fish breaks through the headline, as in the reference shots.
              Decorative: the h1 already names it, so alt stays empty. */}
          <Image
            src="/images/tilapia-cutout.png"
            alt=""
            width={866}
            height={468}
            priority
            sizes="(min-width: 1024px) 420px, 260px"
            className="mx-auto -mt-1 w-[240px] drop-shadow-[0_18px_28px_rgba(6,12,30,0.45)] sm:-mt-4 sm:w-[320px] lg:-mt-5 lg:w-[420px]"
          />

          <p className="mx-auto mt-4 max-w-2xl text-center text-lg leading-relaxed text-teal-100 sm:mt-2 sm:text-xl">
            {ALS.name} breeds tilapia fingerlings for fish farmers, grows tilapia to market size in cages on the
            Volta River, and is opening ALS Academy to train people in fish farming, free of charge.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/partner">Partner with ALS</ButtonLink>
            <ButtonLink href="/fingerlings" variant="on-dark">
              Fingerling availability
            </ButtonLink>
          </div>
        </div>

        {/* Stand-in marker, same pattern as the Photo primitive. The credit
            stays until ALS supplies its own underwater photo. */}
        <p className="absolute bottom-3 left-4 text-xs text-sky/80 sm:left-6">
          Photo: Sebastian Pena Lambarri (Unsplash)
          <span className="ml-2 hidden rounded-sm bg-paper/95 px-1.5 py-0.5 font-medium text-gold-ink sm:inline">
            [TO CONFIRM: replace with ALS photo]
          </span>
        </p>
      </header>

      {/* Facts card, overlapping the hero edge as in the FishNation shot.
          Three confirmed numbers, nothing invented. Pulled up with a negative
          margin; the page rhythm below is unchanged. */}
      <div className="container-als relative z-10 -mt-14 sm:-mt-20">
        <dl className="mx-auto grid max-w-4xl grid-cols-1 gap-6 rounded border border-line bg-white px-6 py-7 shadow-[0_16px_40px_rgba(16,28,61,0.16)] sm:grid-cols-3 sm:gap-4 sm:px-10 sm:py-8">
          {HERO_FACTS.map((fact) => (
            <div key={fact.label} className="text-center sm:border-l sm:border-line sm:first:border-l-0 sm:px-2">
              <dd className="tnum text-4xl font-semibold leading-none text-volta sm:text-[2.75rem]">{fact.value}</dd>
              <dt className="mt-2 text-base leading-snug text-ink-muted">{fact.label}</dt>
            </div>
          ))}
        </dl>
      </div>

      {/* Track record. The giant 17+ figure moved into the hero facts card,
          so this section carries the story and the women-farmers photo. */}
      <section aria-labelledby="track-record" className="section-y">
        <div className="container-als">
          <Split
            media={
              <Photo
                {...PHOTOS.women}
                alt="Women fish farmers holding a net of tilapia at the water's edge"
                placeholder="women farmers at work"
                sizes="(min-width: 1024px) 640px, 100vw"
                className="aspect-[3/2]"
              />
            }
          >
            <h2 id="track-record" className="text-left text-3xl leading-tight text-volta sm:text-4xl">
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
            <p className="mt-6">
              <TextLink href="/about" standalone>
                More about ALS
              </TextLink>
            </p>
          </Split>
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
