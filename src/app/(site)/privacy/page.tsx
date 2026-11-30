import type { Metadata } from "next";
import { PageHeader, TextLink, ToConfirm } from "@/components/site/primitives";
import { ALS, telHref, waHref } from "@/content/als";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What personal information Aquatic Link Solutions collects through its website, why, who can see it, how long it is kept and your rights under Ghana's Data Protection Act.",
  alternates: { canonical: "/privacy" },
};

/** One part of the policy: a left-aligned h2 and its content. */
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

function Sub({ children }: { children: React.ReactNode }) {
  return <h3 className="pt-2 text-xl leading-snug text-volta">{children}</h3>;
}

export default function Page() {
  return (
    <>
      <PageHeader
        title="Privacy policy"
        intro="What we collect when you use this website, why we need it, who can see it and how you can ask us to change or delete it."
      />

      <div className="container-als pb-16 sm:pb-24">
        <article className="mx-auto max-w-3xl text-base leading-relaxed text-ink sm:text-lg">
          <p className="border-l-4 border-action pl-4 text-ink-muted">
            Drafted for {ALS.name} to review before launch.
          </p>
          <p className="mt-4 text-ink-muted">
            Last updated: <ToConfirm>date</ToConfirm>
          </p>

          <Part id="who" title="Who we are">
            <p>
              {ALS.name} ({ALS.short}) is a tilapia hatchery and fish farm in {ALS.location}. Our postal address is{" "}
              {ALS.postal}. We are responsible for the personal information collected through this website.
            </p>
            <p>
              We follow Ghana&apos;s Data Protection Act, 2012 (Act 843). Our registration with the Data Protection
              Commission: <ToConfirm>Data Protection Commission registration number</ToConfirm>.
            </p>
          </Part>

          <Part id="collect" title="What we collect">
            <p>We only collect what you type into our forms, plus a small amount of technical information.</p>

            <Sub>Fingerling and marketplace requests</Sub>
            <p>
              When you press the button to send your request list on WhatsApp, we save the request with a reference
              number. It includes the items, sizes and quantities you chose, the prices shown at the time, whether you
              want delivery or pickup, your preferred date, and your name and phone number.
            </p>

            <Sub>&ldquo;Notify me&rdquo; and quote requests</Sub>
            <p>
              If you ask us to tell you when a fingerling size is available again, or ask for a quote for a large
              order, we save your name, your contact details and what you asked about.
            </p>

            <Sub>Training applications</Sub>
            <p>When you apply for our free training, we ask for:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>your full name and phone number (WhatsApp)</li>
              <li>your email address, if you choose to give it</li>
              <li>your gender, if you choose to give it</li>
              <li>your age range</li>
              <li>your region and town</li>
              <li>your fish farming experience</li>
              <li>whether you prefer training on the farm or online, and your preferred session</li>
              <li>how you heard about ALS</li>
              <li>an optional question about disability, which you are free to skip</li>
              <li>your consent for us to use this information, given with a checkbox</li>
            </ul>

            <Sub>The learning portal</Sub>
            <p>
              If you are accepted for online training, you sign in with a link sent to your email or a code sent to
              your phone. We store your email or phone number for sign-in, and your progress through the lessons.
            </p>

            <Sub>Partnership and contact forms</Sub>
            <p>When you send us a message, we save your name, your contact details and your message.</p>

            <Sub>Technical information</Sub>
            <p>
              Like any website, our hosting provider handles technical details such as your IP address and browser
              type so it can deliver pages and block attacks. Our forms use a spam check that looks at your browser to
              tell people apart from automated programs. Our visitor counts come from analytics that do not use
              cookies and do not build a profile of you.
            </p>
          </Part>

          <Part id="why" title="Why we use it">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                To answer your request. A request is not a sale. We use your details to confirm availability, price
                and date with you on WhatsApp or by phone.
              </li>
              <li>To tell you when fingerlings you asked about are available, or to send you a quote.</li>
              <li>To review your training application, contact you about it and plan sessions.</li>
              <li>To give accepted trainees access to the learning portal and keep track of their progress.</li>
              <li>To reply to partnership and contact messages.</li>
              <li>To keep the website working and protect it from spam and abuse.</li>
              <li>
                To report how many people we train, as anonymous totals, to funders and partners who support the
                programme.
              </li>
            </ul>
            <p>We do not sell your information, and we do not use it for advertising.</p>
          </Part>

          <Part id="basis" title="Our reasons under the law">
            <p>
              We use your information because you asked us to do something for you, such as answer an order request,
              send a quote or review a training application. For training applications, we also ask for your clear
              consent with a checkbox before you send the form.
            </p>
            <p>
              You can withdraw your consent at any time by contacting us. This does not affect anything we did with
              your information before you withdrew it.
            </p>
          </Part>

          <Part id="sensitive" title="Gender and disability answers">
            <p>
              The questions about gender and disability on the training form are optional. You can leave them blank
              and still apply.
            </p>
            <p>We ask for two reasons only:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>to plan support you may need, for example at an on-farm session</li>
              <li>to report anonymous totals to funders, such as how many women took part</li>
            </ul>
            <p>
              Only ALS staff with the owner or trainer role can see these answers. They are never shown on the public
              website, except as counts that cannot identify anyone.
            </p>
          </Part>

          <Part id="access" title="Who can see your information">
            <p>
              Only ALS staff can see the information you send us, and each person sees only what their role needs.
              Gender and disability answers are limited to the owner and trainer roles, as explained above.
            </p>
            <p>
              We do not share your personal details with funders or partners. They only receive anonymous totals.
            </p>
          </Part>

          <Part id="providers" title="Services we use">
            <p>
              We use a small number of companies to run the website. They handle your information only to provide
              their service to us.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Supabase stores our database and runs sign-in for the learning portal.</li>
              <li>
                Cloudflare hosts the website, stores training videos and files, checks forms for spam (Turnstile) and
                counts visits without cookies (Web Analytics).
              </li>
              <li>Resend sends our emails, such as training application updates.</li>
              <li>
                WhatsApp, run by Meta, carries any chat you choose to start with us. Messages you send on WhatsApp
                are also covered by WhatsApp&apos;s own privacy policy.
              </li>
            </ul>
            <p>
              Some of these companies store data outside Ghana. Where our data is stored:{" "}
              <ToConfirm>data storage region for each provider</ToConfirm>.
            </p>
          </Part>

          <Part id="keep" title="How long we keep it">
            <p>
              We keep your information only as long as we need it for the reasons above, or as long as the law
              requires. After that we delete it or remove anything that identifies you.
            </p>
            <p>
              <ToConfirm>
                retention periods for order requests, notify-me and quote requests, training applications, learning
                portal accounts and progress, and contact and partnership messages
              </ToConfirm>
            </p>
          </Part>

          <Part id="browser" title="What we store on your device">
            <p>The site saves a few small things in your browser so it works the way you expect:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                your request list, so it is still there if you close the page. It stays on your device until you
                press the button to send it.
              </li>
              <li>your text size choice</li>
              <li>if you use the learning portal, your sign-in, so you stay signed in</li>
            </ul>
            <p>
              We do not use advertising or tracking cookies. You can clear this storage at any time in your browser
              settings.
            </p>
          </Part>

          <Part id="rights" title="Your rights">
            <p>Under the Data Protection Act, 2012 (Act 843), you can ask us to:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>tell you what information we hold about you and give you a copy</li>
              <li>correct information that is wrong or out of date</li>
              <li>delete your information</li>
              <li>stop using your information, or withdraw your consent</li>
            </ul>
            <p>
              Contact us using the details below. We may ask you to confirm who you are before we act, to protect
              your information. We will reply within <ToConfirm>response time for privacy requests</ToConfirm>.
            </p>
            <p>
              If you are not happy with how we handle your information, you can complain to the Data Protection
              Commission of Ghana.
            </p>
          </Part>

          <Part id="children" title="Children">
            <p>
              Training applicants must be at least{" "}
              <ToConfirm>minimum age for training applicants</ToConfirm>. For applicants under 18:{" "}
              <ToConfirm>whether a parent or guardian must agree, and how</ToConfirm>.
            </p>
          </Part>

          <Part id="security" title="Keeping it safe">
            <p>
              We limit who can see your information by staff role, use secure connections (HTTPS) for every page and
              form, and use trusted providers for storage and sign-in. No system is perfectly secure, but we take
              reasonable care and will tell you if a problem affects your information, as the law requires.
            </p>
          </Part>

          <Part id="contact" title="Contact us about privacy">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Email <TextLink standalone href={`mailto:${ALS.email}`}>{ALS.email}</TextLink>
              </li>
              <li>
                Call <TextLink standalone href={telHref(ALS.phone)}>{ALS.phone}</TextLink>
              </li>
              <li>
                <TextLink standalone href={waHref(ALS.phone, "Hello ALS, I have a question about my personal information.")}>
                  Send us a WhatsApp message
                </TextLink>
              </li>
              <li>Write to {ALS.postal}</li>
              <li>
                Use the <TextLink standalone href="/contact">contact form</TextLink>
              </li>
            </ul>
          </Part>

          <Part id="changes" title="Changes to this policy">
            <p>
              If we change how we use your information, we will update this page and change the date at the top. If
              the change is important, we will also try to tell people who have an application or account with us.
            </p>
          </Part>
        </article>
      </div>
    </>
  );
}
