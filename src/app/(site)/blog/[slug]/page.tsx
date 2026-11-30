import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALS, waHref } from "@/content/als";
import { ButtonLink } from "@/components/site/primitives";
import PostBody from "@/components/site/post-body";
import { categorySlug, getPublishedPost, getPublishedPosts, postDate, readingMinutes } from "@/lib/als/posts";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPublishedPost((await params).slug);
  if (!p) return { title: "Article not found", robots: { index: false } };
  return {
    title: p.seoTitle || p.title,
    description: p.seoDescription || p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.seoTitle || p.title,
      description: p.seoDescription || p.excerpt,
      publishedTime: p.publishAt ?? undefined,
      modifiedTime: p.updatedAt,
      authors: [p.author],
      ...(p.coverUrl ? { images: [{ url: p.coverUrl, alt: p.coverAlt ?? p.title }] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const p = await getPublishedPost((await params).slug);
  if (!p) notFound();
  const more = (await getPublishedPosts({ take: 4 })).filter((x) => x.slug !== p.slug).slice(0, 3);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  // Article and BreadcrumbList structured data (CLAUDE.md section 10)
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: p.title,
      description: p.excerpt,
      datePublished: p.publishAt,
      dateModified: p.updatedAt,
      author: { "@type": "Organization", name: p.author },
      publisher: { "@type": "Organization", name: ALS.name, logo: { "@type": "ImageObject", url: `${siteUrl}/brand/als-logo.png` } },
      mainEntityOfPage: `${siteUrl}/blog/${p.slug}`,
      ...(p.coverUrl ? { image: `${siteUrl}${p.coverUrl}` } : {}),
      articleSection: p.category,
      keywords: p.tags.join(", "),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Blog", item: `${siteUrl}/blog` },
        { "@type": "ListItem", position: 2, name: p.category, item: `${siteUrl}/blog?category=${categorySlug(p.category)}` },
        { "@type": "ListItem", position: 3, name: p.title },
      ],
    },
  ];

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="container-als pb-8 pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-3xl text-base">
          <ol className="flex flex-wrap items-center gap-x-2 text-ink-muted">
            <li>
              <Link href="/blog" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:text-volta">
                Blog
              </Link>
              <span aria-hidden="true"> /</span>
            </li>
            <li>
              <Link href={`/blog?category=${categorySlug(p.category)}`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-volta">
                {p.category}
              </Link>
            </li>
          </ol>
        </nav>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl leading-[1.1] text-volta sm:text-5xl">{p.title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-center text-xl leading-relaxed text-ink-muted">{p.excerpt}</p>
        <p className="mt-5 text-center text-base text-ink-muted">
          {p.author} · <time dateTime={p.publishAt ?? undefined}>{postDate(p.publishAt)}</time> · {readingMinutes(p.body)} min read
        </p>
      </header>

      {p.coverUrl && (
        <div className="container-als">
          <figure className="mx-auto max-w-5xl">
            <Image
              src={p.coverUrl}
              alt={p.coverAlt ?? ""}
              width={1448}
              height={1086}
              priority
              sizes="(min-width: 1024px) 1024px, 100vw"
              className="aspect-[4/3] w-full rounded object-cover sm:aspect-[16/9]"
            />
          </figure>
        </div>
      )}

      <div className="container-als section-y pt-10 sm:pt-14">
        <div className="mx-auto max-w-[42rem]">
          <PostBody markdown={p.body} />

          <aside aria-labelledby="next-steps" className="mt-14 rounded border border-line bg-paper p-6 sm:p-8">
            <h2 id="next-steps" className="text-left text-2xl text-volta">
              Stocking or learning?
            </h2>
            <p className="mt-3 text-lg leading-relaxed">
              See which fingerling sizes can be booked now, or register for free training with ALS Academy.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/fingerlings">Fingerlings</ButtonLink>
              <ButtonLink href="/training" variant="secondary">
                ALS Academy
              </ButtonLink>
            </div>
            <p className="mt-5 text-base">
              Questions about this article?{" "}
              <a href={waHref(ALS.phone, `Hello ALS, I read "${p.title}" and have a question.`)} className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
                Ask us on WhatsApp
              </a>
            </p>
          </aside>
        </div>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="more" className="section-y border-t border-line bg-paper">
          <div className="container-als">
            <h2 id="more" className="text-3xl text-volta">
              More from the blog
            </h2>
            <ul className="mx-auto mt-10 max-w-3xl divide-y divide-line border-y border-line">
              {more.map((m) => (
                <li key={m.id} className="py-6">
                  <Link href={`/blog/${m.slug}`} className="text-xl font-semibold text-volta hover:underline">
                    {m.title}
                  </Link>
                  <p className="mt-1 text-base text-ink-muted">{postDate(m.publishAt)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}
