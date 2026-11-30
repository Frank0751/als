import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ALS } from "@/content/als";
import { ghs } from "@/lib/als/format";
import { getMarketProducts, slugifyCategory, STOCK_LABEL } from "@/lib/als/products";
import { PageHeader, ToConfirm } from "@/components/site/primitives";

export const metadata: Metadata = {
  title: "Marketplace",
  description:
    "Nets, harvesting equipment, aeration, feeding and accessories for fish farmers, ordered on WhatsApp from Aquatic Link Solutions in Akuse.",
  alternates: { canonical: "/marketplace" },
};

export const dynamic = "force-dynamic";

// Equipment and accessories (CLAUDE.md sections 3 and 4). Filters are plain
// links and a GET form, so the page works without JavaScript and every view
// has its own URL.

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category = "", q = "" } = await searchParams;
  const all = await getMarketProducts();
  const categories = [...new Set(all.map((p) => p.category))];
  const query = q.trim().toLowerCase();
  const shown = all.filter(
    (p) =>
      (!category || slugifyCategory(p.category) === category) &&
      (!query || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(query))
  );
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded border px-4 text-base ${active ? "border-volta bg-volta text-sand" : "border-line bg-paper hover:border-volta"}`;

  return (
    <>
      <PageHeader
        title="Marketplace"
        intro={`Equipment and accessories for fish farmers. Add what you need to your request list and send it to ALS on WhatsApp. Nothing is paid on this website.`}
      />
      <div className="container-als pb-24">
        <div className="mx-auto mb-10 max-w-3xl text-base">
          <ToConfirm block>the products ALS sells, with prices and photos. The items below are sample data.</ToConfirm>
        </div>

        <form action="/marketplace" method="get" role="search" className="mx-auto flex max-w-2xl gap-2">
          {category && <input type="hidden" name="category" value={category} />}
          <label htmlFor="m-q" className="sr-only">
            Search the marketplace
          </label>
          <input
            id="m-q"
            name="q"
            defaultValue={q}
            placeholder="Search nets, feed, aerators"
            className="h-12 min-w-0 flex-1 rounded border border-input bg-paper px-4 text-base"
          />
          <button type="submit" className="h-12 rounded bg-volta px-5 text-base font-semibold text-sand hover:bg-teal-700">
            Search
          </button>
        </form>

        <nav aria-label="Categories" className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href={q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace"} className={chip(!category)} aria-current={!category ? "page" : undefined}>
            All
          </Link>
          {categories.map((c) => {
            const slug = slugifyCategory(c);
            const href = `/marketplace?category=${slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
            return (
              <Link key={c} href={href} className={chip(category === slug)} aria-current={category === slug ? "page" : undefined}>
                {c}
              </Link>
            );
          })}
        </nav>

        <p className="mt-8 text-center text-base text-ink-muted" aria-live="polite">
          {shown.length} {shown.length === 1 ? "item" : "items"}
          {query ? ` matching "${q}"` : ""}
        </p>

        {shown.length === 0 ? (
          <div className="mx-auto mt-8 max-w-xl text-center text-lg">
            <p className="text-center">Nothing matches that search.</p>
            <p className="mt-3 text-center">
              <Link href="/marketplace" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
                Show all items
              </Link>{" "}
              or ask us on WhatsApp on {ALS.phone}.
            </p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => (
              <li key={p.id}>
                <Link href={`/marketplace/${p.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded border border-line bg-paper">
                    {p.imageUrl ? (
                      <Image
                        src={p.imageUrl}
                        alt={p.imageAlt ?? ""}
                        fill
                        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center p-4 text-center text-sm text-gold-ink">
                        [TO CONFIRM: photo of {p.name}]
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-ink-muted">{p.category}</p>
                  <h2 className="mt-1 text-left text-xl leading-snug text-volta group-hover:underline">{p.name}</h2>
                  <p className="tnum mt-2 flex flex-wrap items-baseline gap-x-3 text-lg">
                    <strong>{ghs(p.price)}</strong>
                    <span className="text-base text-ink-muted">per {p.unit}</span>
                    <span className={`text-base ${p.stockStatus === "OUT_OF_STOCK" ? "text-ink-muted" : p.stockStatus === "LOW_STOCK" ? "text-gold-ink" : "text-volta"}`}>
                      {STOCK_LABEL[p.stockStatus] ?? p.stockStatus}
                    </span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
