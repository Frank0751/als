import Link from "next/link";
import { ALS, waHref } from "@/content/als";

// Shown for unknown URLs and missing products (ui-ux-pro-max: error-recovery,
// persistent-nav). Offers the pages people most often look for.

const PLACES = [
  ["/fingerlings", "Tilapia fingerlings"],
  ["/marketplace", "Marketplace"],
  ["/training", "ALS Academy"],
  ["/partner", "Partner with ALS"],
  ["/contact", "Contact"],
] as const;

export default function NotFoundContent() {
  return (
    <section className="container-als section-y">
      <h1 className="text-4xl text-volta sm:text-5xl">We could not find that page</h1>
      <p className="mx-auto mt-5 max-w-xl text-center text-lg leading-relaxed">
        The link may be old, or the item may no longer be listed. These pages might help:
      </p>
      <ul className="mx-auto mt-8 max-w-md divide-y divide-line border-y border-line">
        {PLACES.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="flex min-h-12 items-center text-lg font-semibold text-volta underline-offset-4 hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-8 max-w-xl text-center text-lg">
        Or ask us on WhatsApp:{" "}
        <a href={waHref(ALS.phone, "Hello ALS, I am looking for something on your website.")} className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
          {ALS.phone}
        </a>
      </p>
    </section>
  );
}
