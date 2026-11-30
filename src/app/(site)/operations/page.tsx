import type { Metadata } from "next";
import { ALS, PHOTOS } from "@/content/als";
import { ButtonLink, PageHeader, Photo, Section, SectionHeading, TextLink, ToConfirm } from "@/components/site/primitives";
import { Split, SplitTitle } from "@/components/site/split";

export const metadata: Metadata = {
  title: "Our operations",
  description:
    "The ALS tilapia hatchery and fingerling production in Akuse, and cage grow-out on the Volta River in the Eastern Region of Ghana.",
  alternates: { canonical: "/operations" },
};

// Hatchery and fingerling production, cage grow-out on the Volta River,
// quality and biosecurity, photo gallery (CLAUDE.md section 3). Operational
// detail is due from ALS on 7 Dec; nothing here is invented in the meantime.

const GALLERY = [
  { ...PHOTOS.ponds, alt: "Rows of fish ponds at the ALS farm", label: "the ponds" },
  { ...PHOTOS.fingerlings, alt: "Fingerlings being counted into a basket", label: "fingerling grading" },
  { ...PHOTOS.harvest, alt: "Harvested tilapia from the cages", label: "a cage harvest" },
  { ...PHOTOS.training, alt: "Trainees at the pond side", label: "trainees on the farm" },
];

export default function OperationsPage() {
  return (
    <>
      <PageHeader
        title="Our operations"
        intro={`A hatchery in ${ALS.town} that produces fingerlings for other farmers, and cages on the Volta River where we raise our own tilapia to market size.`}
      />

      <Section tone="paper" labelledBy="hatchery">
        <h2 id="hatchery" className="sr-only">
          The hatchery and cage grow-out
        </h2>
        <div className="space-y-16 sm:space-y-24">
          <Split
            media={
              <Photo
                {...PHOTOS.fingerlings}
                alt="Tilapia fingerlings in a basket at the hatchery"
                placeholder="the hatchery"
                priority
                sizes="(min-width: 1024px) 640px, 100vw"
                className="aspect-[3/2]"
              />
            }
          >
            <SplitTitle>The hatchery and fingerling production</SplitTitle>
            <p className="mt-4 text-lg leading-relaxed">
              Fingerling production is our main business. Tilapia are bred at the hatchery, raised past the fry stage
              and graded by size before they go to farmers for stocking in ponds and cages.
            </p>
            <div className="mt-5 text-base">
              <ToConfirm block>
                how the hatchery works: broodstock, hatching method, nursing, how fingerlings are graded and how many
                ALS can produce in a cycle
              </ToConfirm>
            </div>
            <p className="mt-4">
              <TextLink href="/fingerlings" standalone>
                Fingerling sizes and availability
              </TextLink>
            </p>
          </Split>

          <Split
            reverse
            media={
              <Photo
                {...PHOTOS.harvest}
                alt="Tilapia harvested from a cage on the Volta River"
                placeholder="the cages on the Volta"
                sizes="(min-width: 1024px) 640px, 100vw"
                className="aspect-[3/2]"
              />
            }
          >
            <SplitTitle>Cage grow-out on the Volta River</SplitTitle>
            <p className="mt-4 text-lg leading-relaxed">
              In cages on the Volta, we raise tilapia from fingerling to market size.
            </p>
            <p className="mt-4">
              <TextLink href="/blog/tilapia-cage-farming-in-ghana" standalone>
                How tilapia cage farming works
              </TextLink>
            </p>
            <div className="mt-5 text-base">
              <ToConfirm block>
                where the cages are, how many there are, how long a cycle takes and who buys the market-size fish
              </ToConfirm>
            </div>
          </Split>
        </div>
      </Section>

      <Section labelledBy="quality">
        <SectionHeading
          id="quality"
          title="Quality and biosecurity"
          lead="How we keep fish healthy, and what a farmer can expect from every batch."
        />
        <div className="mx-auto max-w-3xl">
          <ToConfirm block>
            the checks ALS carries out on water, feed and fish health, how disease is kept out of the hatchery, and
            how fingerlings are packed and transported
          </ToConfirm>
        </div>
      </Section>

      <Section tone="paper" labelledBy="gallery">
        <SectionHeading id="gallery" title="The farm in pictures" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {GALLERY.map((g, i) => (
            <li key={g.src} className={i === 0 || i === 3 ? "lg:col-span-7" : "lg:col-span-5"}>
              <Photo
                src={g.src}
                width={g.width}
                height={g.height}
                alt={g.alt}
                placeholder={g.label}
                sizes="(min-width: 1024px) 600px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[3/2] h-full"
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="visit">
        <h2 id="visit" className="text-3xl text-volta sm:text-4xl">
          Visiting the farm
        </h2>
        <div className="mx-auto mt-6 max-w-2xl">
          <ToConfirm block>whether ALS welcomes visitors, and the days and hours for visits</ToConfirm>
        </div>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/contact" variant="secondary">
            Contact the farm
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
