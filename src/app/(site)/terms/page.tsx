import type { Metadata } from "next";
import { PageHeader, TextLink, ToConfirm } from "@/components/site/primitives";
import { ALS, telHref, waHref } from "@/content/als";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The terms for using the Aquatic Link Solutions website, sending order requests on WhatsApp, applying for free training and using the learning portal.",
  alternates: { canonical: "/terms" },
};

/** One part of the terms: a left-aligned h2 and its content. */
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

export default function Page() {
  return (
    <>
      <PageHeader
        title="Terms"
        intro="The rules for using this website, sending us order requests and taking part in our free training. Please read them before you use the site."
      />

      <div className="container-als pb-16 sm:pb-24">
        <article className="mx-auto max-w-3xl text-base leading-relaxed text-ink sm:text-lg">
          <p className="border-l-4 border-action pl-4 text-ink-muted">
            Drafted for {ALS.name} to review before launch.
          </p>
          <p className="mt-4 text-ink-muted">
            Last updated: <ToConfirm>date</ToConfirm>
          </p>

          <Part id="about" title="About these terms">
            <p>
              This website is run by {ALS.name} ({ALS.short}), a tilapia hatchery and fish farm in {ALS.location}.
              Postal address: {ALS.postal}. Business registration number:{" "}
              <ToConfirm>business registration number</ToConfirm>.
            </p>
            <p>
              By using this website you agree to these terms. If you do not agree, please do not use the site. How we
              handle your personal information is explained in our <TextLink href="/privacy">privacy policy</TextLink>.
            </p>
          </Part>

          <Part id="use" title="Using the site">
            <p>You are welcome to browse the site, read our guides and share links to our pages. Please do not:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>send false information, or requests in someone else&apos;s name</li>
              <li>send spam, or try to overload or break the site</li>
              <li>try to get into parts of the site or data that are not meant for you</li>
            </ul>
            <p>
              We may block access, or remove requests and messages, if someone breaks these rules. The site is still
              being built, so some pages may change or be unavailable for a time.
            </p>
          </Part>

          <Part id="orders" title="Order requests through WhatsApp">
            <p>
              You cannot pay on this website. Instead, you add fingerlings or equipment to a request list and send it
              to us on WhatsApp. When you press the button, we save your request with a reference number, so we have a
              record even if the chat is lost.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                A request is not a confirmed sale, and it is not a contract. There is only an agreement once ALS
                confirms availability, price and date with you on WhatsApp or by phone.
              </li>
              <li>
                Payment is agreed directly with ALS staff. It is never made on this website, and we will never ask
                for card or bank details here.
              </li>
              <li>
                Prices and availability shown on the site can change. The price that applies is the one ALS confirms
                with you.
              </li>
              <li>
                If WhatsApp does not open on your device, your request is still saved. You can copy it or call us on{" "}
                <TextLink href={telHref(ALS.phone)}>{ALS.phone}</TextLink>.
              </li>
            </ul>
          </Part>

          <Part id="fingerlings" title="Fingerlings are live fish">
            <p>
              We produce fingerlings in cycles, so availability changes. Each size shows its status: Available,
              Limited, Fully booked until a set date, or Taking requests for next cycle. We schedule orders by
              production cycle and cannot promise a size before it is ready.
            </p>
            <p>
              Fingerlings are live animals and need careful handling. How they are packed, collected or delivered,
              and when, is agreed with ALS for each order. Who is responsible for the fish after they leave the farm:{" "}
              <ToConfirm>responsibility for fingerlings after pickup or handover, and what happens if fish die in transport</ToConfirm>.
            </p>
          </Part>

          <Part id="notify" title="Notify me and quote requests">
            <p>
              You can ask us to tell you when a fingerling size is available again, or ask for a quote for a large
              order. These are requests for information. They do not reserve fish for you, and a quote only becomes an
              agreement when ALS confirms it with you.
            </p>
          </Part>

          <Part id="training" title="Free training">
            <p>
              Our training is free. You apply with the form on the <TextLink href="/training/apply">Apply to
              Train</TextLink> page.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Sending an application does not guarantee a place. ALS decides who to accept, for which format and
                for which session, based on places available and the aims of the programme.
              </li>
              <li>
                On-farm sessions are held at a working fish farm. Rules for conduct and safety
                at the farm: <ToConfirm>on-farm conduct and safety rules</ToConfirm>.
              </li>
              <li>
                We may change or cancel a session date. If we do, we will contact you using the details you gave us.
              </li>
            </ul>
          </Part>

          <Part id="portal" title="Learning portal accounts">
            <p>
              If you are accepted for online training, you can sign in to the learning portal with a link sent to
              your email or a code sent to your phone. Your account is for you alone.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Do not share your sign-in link, code or account with anyone else.</li>
              <li>Tell us straight away if you think someone else has used your account.</li>
              <li>
                We may close an account that is shared or misused. We keep a record of your lesson progress so you can
                continue where you stopped.
              </li>
            </ul>
          </Part>

          <Part id="content" title="Our content">
            <p>
              The text, photos, videos, lesson notes and other material on this site belong to ALS or are used with
              permission. You may use them for your own learning and your own farm. You may share links to our pages.
            </p>
            <p>
              Please do not copy, republish, sell or upload our videos and notes elsewhere without written permission
              from ALS.
            </p>
          </Part>

          <Part id="links" title="WhatsApp and other websites">
            <p>
              Our buttons open WhatsApp, which is run by Meta, and some pages link to other websites. Those services
              have their own terms and privacy policies. We are not responsible for how they work or what they
              contain.
            </p>
          </Part>

          <Part id="liability" title="Limits on our responsibility">
            <p>
              Our guides and training give general advice based on our experience. Results on your farm depend on
              many things we cannot control, such as water quality, feed, weather and daily care. Please use your own
              judgement and ask us if you are unsure.
            </p>
            <p>
              We work to keep the site accurate and running, but we cannot promise it will always be available or free
              of mistakes. As far as the law of Ghana allows, ALS is not responsible for losses caused by using the
              site, by the site being unavailable, or by relying on general information on it. Nothing in these terms
              takes away rights you have under Ghanaian law that cannot be removed.
            </p>
          </Part>

          <Part id="law" title="Law that applies">
            <p>
              These terms are governed by the laws of the Republic of Ghana. Any dispute will be handled by the courts
              of Ghana. We would always prefer to talk first and solve a problem directly with you.
            </p>
          </Part>

          <Part id="changes" title="Changes to these terms">
            <p>
              We may update these terms as the website and our services grow. The date at the top shows when they last
              changed. If you keep using the site after a change, the new terms apply.
            </p>
          </Part>

          <Part id="contact" title="Contact us">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Call <TextLink standalone href={telHref(ALS.phone)}>{ALS.phone}</TextLink>
              </li>
              <li>
                <TextLink standalone href={waHref(ALS.phone, "Hello ALS, I have a question about your website terms.")}>
                  Send us a WhatsApp message
                </TextLink>
              </li>
              <li>
                Email <TextLink standalone href={`mailto:${ALS.email}`}>{ALS.email}</TextLink>
              </li>
              <li>Write to {ALS.postal}</li>
              <li>
                Use the <TextLink standalone href="/contact">contact form</TextLink>
              </li>
            </ul>
          </Part>
        </article>
      </div>
    </>
  );
}
