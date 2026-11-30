import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALS, waHref } from "@/content/als";
import { ghs } from "@/lib/als/format";
import { getProductBySlug, slugifyCategory, STOCK_LABEL } from "@/lib/als/products";
import { TextLink, ToConfirm } from "@/components/site/primitives";
import ProductOrder from "@/components/site/product-order";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Item not found" };
  return {
    title: p.name,
    description: `${p.description} ${ghs(p.price)} per ${p.unit}. Order on WhatsApp from Aquatic Link Solutions, Akuse.`.slice(0, 160),
    alternates: { canonical: `/marketplace/${p.slug}` },
    openGraph: p.imageUrl ? { images: [{ url: p.imageUrl, alt: p.imageAlt ?? p.name }] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug((await params).slug);
  if (!p || p.kind !== "MARKET") notFound();

  // Structured data for search engines (CLAUDE.md section 10)
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.description,
      category: p.category,
      ...(p.imageUrl ? { image: p.imageUrl } : {}),
      brand: { "@type": "Organization", name: ALS.name },
      offers: {
        "@type": "Offer",
        priceCurrency: "GHS",
        price: p.price.toFixed(2),
        availability:
          p.stockStatus === "OUT_OF_STOCK" ? "https://schema.org/OutOfStock" : p.stockStatus === "LOW_STOCK" ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
        seller: { "@type": "Organization", name: ALS.name },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Marketplace", item: "/marketplace" },
        { "@type": "ListItem", position: 2, name: p.category, item: `/marketplace?category=${slugifyCategory(p.category)}` },
        { "@type": "ListItem", position: 3, name: p.name },
      ],
    },
  ];

  return (
    <div className="container-als pb-24 pt-8 sm:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="text-base">
        <ol className="flex flex-wrap items-center gap-x-2 text-ink-muted">
          <li>
            <Link href="/marketplace" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:text-volta">
              Marketplace
            </Link>
            <span aria-hidden="true"> /</span>
          </li>
          <li>
            <Link href={`/marketplace?category=${slugifyCategory(p.category)}`} className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:text-volta">
              {p.category}
            </Link>
            <span aria-hidden="true"> /</span>
          </li>
          <li aria-current="page" className="text-ink">
            {p.name}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-[4/3] overflow-hidden rounded border border-line bg-paper">
          {p.imageUrl ? (
            <Image src={p.imageUrl} alt={p.imageAlt ?? ""} fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center p-6 text-center text-gold-ink">[TO CONFIRM: photo of {p.name}]</span>
          )}
        </div>
        <div>
          <h1 className="text-left text-4xl leading-tight text-volta">{p.name}</h1>
          <p className="tnum mt-4 flex flex-wrap items-baseline gap-x-3 text-2xl">
            <strong>{ghs(p.price)}</strong>
            <span className="text-lg text-ink-muted">per {p.unit}</span>
          </p>
          <p className={`mt-2 text-lg font-semibold ${p.stockStatus === "OUT_OF_STOCK" ? "text-ink-muted" : p.stockStatus === "LOW_STOCK" ? "text-gold-ink" : "text-volta"}`}>
            {STOCK_LABEL[p.stockStatus] ?? p.stockStatus}
          </p>
          <p className="mt-6 text-lg leading-relaxed">{p.description}</p>
          <p className="mt-3 text-base">
            <ToConfirm>product details and price from ALS; this is sample data</ToConfirm>
          </p>
          <div className="mt-8 border-t border-line pt-8">
            <ProductOrder product={p} />
          </div>
          <p className="mt-8 text-base leading-relaxed">
            Questions about this item?{" "}
            <TextLink href={waHref(ALS.phone, `Hello ALS, I have a question about: ${p.name}`)}>Ask on WhatsApp</TextLink>.
            Nothing is paid on this website. ALS confirms availability, price and delivery with you directly.
          </p>
        </div>
      </div>
    </div>
  );
}
