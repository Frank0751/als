import type { Metadata } from "next";
import { PageHeader, TextLink, ToConfirm } from "@/components/site/primitives";
import { ALS, telHref, waHref } from "@/content/als";

export const metadata: Metadata = {
  title: "Accessibility statement",
  description:
    "What the Aquatic Link Solutions website is built to do for accessibility, what still needs work, and how to report a problem.",
  alternates: { canonical: "/accessibility" },
};

/** One numbered part of the statement: a left-aligned h2 and its content. */
function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 scroll-mt-24">
      <h2 id={id} className="text-left text-2xl leading-tight text-volta sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

const contents = [
  { id: "standard", title: "The standard we aim for" },
  { id: "features", title: "What the site is built to do" },
  { id: "training", title: "Training videos and notes" },
  { id: "limits", title: "What still needs work" },
  { id: "report", title: "Report a problem" },
  { id: "review", title: "About this statement" },
];

export default function Page() {
  return (
    <>
      <PageHeader
        title="Accessibility statement"
        intro="We want everyone to be able to use this website, including people with a disability, people who use a screen reader and people on a basic phone with slow data."
      />

      <div className="container-als pb-16 sm:pb-24">
        <article className="mx-auto max-w-3xl text-base leading-relaxed text-ink sm:text-lg">
          <p className="border-l-4 border-action pl-4 text-ink-muted">
            Drafted for {ALS.name} to review before launch.
          </p>

          <nav aria-labelledby="contents" className="mt-10">
            <h2 id="contents" className="text-left text-2xl leading-tight text-volta sm:text-3xl">
              Contents
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              {contents.map((c) => (
                <li key={c.id}>
                  <TextLink href={`#${c.id}`} standalone>{c.title}</TextLink>
                </li>
              ))}
            </ul>
          </nav>

          <Part id="standard" title="The standard we aim for">
            <p>
              We are building this site to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. This
              is the international standard for websites that work for people with a wide range of disabilities.
            </p>
            <p>
              This is our aim, not a certificate. The site has not been audited by an outside organisation. Where we
              know something falls short, we say so below.
            </p>
          </Part>

          <Part id="features" title="What the site is built to do">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Work with a keyboard alone. You can reach every link, button and form field with the Tab key, and a
                clear outline shows where you are on the page.
              </li>
              <li>
                Offer a &ldquo;Skip to content&rdquo; link as the first thing on every page, so you do not have
                to move through the menu each time.
              </li>
              <li>
                Let you make the text bigger. Use the text size control in the footer, or in the menu on a phone. The
                site remembers your choice on that device.
              </li>
              <li>
                Respect the &ldquo;reduce motion&rdquo; setting on your phone or computer. If it is on, the site
                turns off animations.
              </li>
              <li>
                Describe every image. Our staff cannot save a photo on the site without a short text description, so
                screen readers can read it out.
              </li>
              <li>Use buttons and links at least 44 pixels tall, so they are easy to tap with a finger.</li>
              <li>Use headings in a logical order, so screen reader users can jump between sections.</li>
              <li>Use text and background colours with enough contrast to read in bright light.</li>
              <li>Use plain language and short sentences.</li>
              <li>
                Work on low-cost Android phones and slow mobile data. Pages are kept light and images are compressed
                to load quickly.
              </li>
            </ul>
          </Part>

          <Part id="training" title="Training videos and notes">
            <p>
              Our training programme puts women and persons with disabilities first, so the learning portal has its
              own rules.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Every training video must have captions.</li>
              <li>Every lesson has a short written summary. Some lessons also have notes you can download.</li>
              <li>
                You can read a lesson&apos;s summary and notes without playing the video. This helps if you are deaf
                or hard of hearing, or if your data is low.
              </li>
              <li>Each video shows its file size before you play it, and you can choose a lower quality to save data.</li>
              <li>Full written transcripts will be added where ALS provides them.</li>
            </ul>
          </Part>

          <Part id="limits" title="What still needs work">
            <p>We are honest about what is not finished yet.</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                The site is still being built. Some pages have missing details, marked in yellow as &ldquo;to
                confirm&rdquo;, and some photos are stand-ins until ALS supplies its own.
              </li>
              <li>The site is in English only. We plan to add Twi later.</li>
              <li>
                Some downloadable documents, such as lesson notes in PDF, may not yet work well with every screen
                reader. If one does not work for you, ask us and we will give you the information another way.
              </li>
              <li>
                WhatsApp and some other services we link to are run by other companies. We cannot control how
                accessible they are.
              </li>
            </ul>
          </Part>

          <Part id="report" title="Report a problem">
            <p>
              If something on this site is hard to use, or you need information in another form, please tell us. You
              can contact us in the way that suits you best.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Call us on <TextLink href={telHref(ALS.phone)}>{ALS.phone}</TextLink>
              </li>
              <li>
                <TextLink
                  href={waHref(ALS.phone, "Hello ALS, I want to report a problem using your website.")}
                >
                  Send us a WhatsApp message
                </TextLink>{" "}
                on {ALS.phone}
              </li>
              <li>
                Email <TextLink standalone href={`mailto:${ALS.email}`}>{ALS.email}</TextLink>
              </li>
              <li>
                Use the <TextLink standalone href="/contact">contact form</TextLink>
              </li>
            </ul>
            <p>It helps us if you can tell us:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>which page you were on</li>
              <li>what you were trying to do</li>
              <li>what phone or computer you were using, and any assistive tool such as a screen reader</li>
            </ul>
            <p>
              We will reply within <ToConfirm>response time</ToConfirm> and tell you what we will do about it.
            </p>
          </Part>

          <Part id="review" title="About this statement">
            <p>
              Before each new feature goes live, we check it with a keyboard only, with an automated accessibility
              checker, and on a low-cost Android phone with a slow connection.
            </p>
            <p>
              This statement was last reviewed on <ToConfirm>date of last review</ToConfirm>. We will update it as the
              site grows.
            </p>
          </Part>
        </article>
      </div>
    </>
  );
}
