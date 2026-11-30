import Image from "next/image";
import Link from "next/link";
import { ChevronDownIcon } from "lucide-react";
import { ACADEMY, ALS, PHOTOS } from "@/content/als";
import { ButtonLink, Photo, Section, SectionHeading, TextLink } from "@/components/site/primitives";
import { Split, SplitTitle } from "@/components/site/split";
import { getPublishedPosts, postDate } from "@/lib/als/posts";

// Home (CLAUDE.md section 3). Written for two readers at once: an investor
// deciding in 30 seconds whether ALS is serious, and a farmer on a phone
// looking for fingerlings or training. Investors and partners come first.
// The hero is a full-bleed underwater photograph behind the headline, with
// ALS's three confirmed facts in a card that overlaps its bottom edge; the
// navy scrim exists for text contrast, not decoration. The underwater photo
// is a stand-in until ALS supplies its own (credited below the image).
// Latest blog posts join this page once the blog has posts (M4).

const PARTNER_TYPES = ["Investors", "Development partners", "NGOs", "Buyers", "Research institutions"];

// The latest posts change when ALS publishes, so render per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const latest = await getPublishedPosts({ take: 3 });
  return (
    <>
      {/* Full-bleed hero. The image is decorative behind the headline, so it
          gets empty alt text; the scrim guarantees worst-case contrast of
          about 6:1 for white and 4.5:1 for sky text over the brightest part
          of the photo. */}
      <header className="relative isolate bg-volta-night text-sand">
        <Image
          src="/images/underwater-school.jpg"
          alt=""
          width={2400}
          height={1600}
          priority
          fetchPriority="high"
          sizes="100vw"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(to bottom, rgba(16,28,61,0.55) 0%, rgba(16,28,61,0.68) 45%, rgba(16,28,61,0.88) 100%)",
          }}
        />
        <div className="container-als relative flex min-h-[72svh] flex-col items-center justify-center py-20 text-center sm:min-h-[78svh] sm:py-28">
          <h1 className="max-w-4xl text-balance text-4xl leading-[1.08] sm:text-6xl">
            Tilapia fingerlings from Akuse, raised for farmers across Ghana
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-sky sm:text-xl">
            {ALS.name} breeds tilapia fingerlings for fish farmers, grows tilapia to market size in cages on the
            Volta River, and is opening ALS Academy to train people in fish farming, free of charge.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/partner">Partner with ALS</ButtonLink>
            <ButtonLink href="/fingerlings" variant="on-dark">
              Fingerling availability
            </ButtonLink>
          </div>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-sand/90">
            Want to learn?{" "}
            <Link
              href="/training"
              className="font-semibold text-sky underline decoration-sky/60 decoration-2 underline-offset-4 hover:decoration-sand"
            >
              ALS Academy trains people free of charge
            </Link>
            .
          </p>
          <a
            href="#track-record"
            className="mt-12 inline-flex min-h-11 flex-col items-center gap-1 text-sm font-semibold text-sky hover:text-sand"
          >
            Scroll
            <ChevronDownIcon aria-hidden className="size-4 animate-bounce motion-reduce:animate-none" />
          </a>
          <p className="absolute bottom-20 right-3 text-[11px] text-sky/70 sm:bottom-24">
            Photo: Sebastian Pena Lambarri / Unsplash. Replace with an ALS underwater photo.
          </p>
        </div>
      </header>

      {/* Three confirmed facts (all supplied by ALS), in a card that overlaps
          the hero's bottom edge. No overlap on phones: the card stacks below. */}
      <div className="container-als relative z-10 mt-8 sm:-mt-16">
        <dl className="grid gap-y-5 rounded border border-line bg-sand px-5 py-6 text-center shadow-sm sm:grid-cols-3 sm:gap-x-6 sm:px-2 sm:py-0 sm:shadow-md sm:divide-x sm:divide-line">
          <div className="flex flex-col-reverse justify-center gap-1 sm:py-8">
            <dt className="text-sm leading-snug text-ink-muted sm:text-base">years producing fingerlings</dt>
            <dd className="tnum text-3xl font-semibold text-volta sm:text-5xl">{ALS.yearsInBusiness}+</dd>
          </div>
          <div className="flex flex-col-reverse justify-center gap-1 sm:py-8">
            <dt className="text-sm leading-snug text-ink-muted sm:text-base">of our clients are women</dt>
            <dd className="tnum text-3xl font-semibold text-volta sm:text-5xl">{ALS.womenClientsPercent}%</dd>
          </div>
          <div className="flex flex-col-reverse justify-center gap-1 sm:py-8">
            <dt className="text-sm leading-snug text-ink-muted sm:text-base">
              people to train in {ALS.trainingTarget.years} years, free of charge
            </dt>
            <dd className="tnum text-3xl font-semibold text-volta sm:text-5xl">
              {ALS.trainingTarget.people.toLocaleString("en-GB")}+
            </dd>
          </div>
        </dl>
      </div>

      <section id="track-record" aria-labelledby="track-record" className="section-y">
        <div className="container-als">
          <Split
            reverse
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
            <h2 id="track-record" className="text-3xl leading-tight text-volta sm:text-4xl">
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
