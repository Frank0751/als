import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/site/primitives";
import { categorySlug, getPublishedPosts, POST_CATEGORIES, postDate, readingMinutes } from "@/lib/als/posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Guides on tilapia fingerlings, cage farming on the Volta, fish farming in Ghana, ALS Academy training stories and news from Aquatic Link Solutions.",
  alternates: { canonical: "/blog" },
};

// Scheduled posts appear on their publish time, so render per request.
export const dynamic = "force-dynamic";

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: cat = "" } = await searchParams;
  const category = POST_CATEGORIES.find((c) => categorySlug(c) === cat);
  const posts = await getPublishedPosts({ category });
  const all = category ? await getPublishedPosts() : posts;
  const used = POST_CATEGORIES.filter((c) => all.some((p) => p.category === c));
  const [lead, ...rest] = posts;
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded border px-4 text-base ${active ? "border-volta bg-volta text-white" : "border-line bg-white hover:border-volta"}`;

  return (
    <>
      <PageHeader
        title="Blog"
        intro="Practical guides on tilapia fingerlings and cage farming, and news from our farm in Akuse and ALS Academy."
      />
      <div className="container-als pb-24">
        {used.length > 1 && (
          <nav aria-label="Categories" className="mb-10 flex flex-wrap justify-center gap-2">
            <Link href="/blog" className={chip(!category)} aria-current={!category ? "page" : undefined}>
              All
            </Link>
            {used.map((c) => (
              <Link key={c} href={`/blog?category=${categorySlug(c)}`} className={chip(category === c)} aria-current={category === c ? "page" : undefined}>
                {c}
              </Link>
            ))}
          </nav>
        )}

        {posts.length === 0 ? (
          <p className="mx-auto max-w-xl text-center text-lg">
            {category ? "No posts in this category yet." : "The first articles are on their way."}{" "}
            <Link href="/blog" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
              {category ? "See all posts" : "Check back soon"}
            </Link>
          </p>
        ) : (
          <>
            {/* The newest post leads, larger; the rest follow as a list */}
            <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {lead.coverUrl && (
                <Link href={`/blog/${lead.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded lg:col-span-7" tabIndex={-1} aria-hidden="true">
                  <Image src={lead.coverUrl} alt="" fill priority sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
                </Link>
              )}
              <div className={lead.coverUrl ? "lg:col-span-5" : "lg:col-span-12"}>
                <p className="text-base font-semibold text-sea">{lead.category}</p>
                <h2 className="mt-2 text-left text-3xl leading-tight sm:text-4xl">
                  <Link href={`/blog/${lead.slug}`} className="text-volta hover:underline">
                    {lead.title}
                  </Link>
                </h2>
                <p className="mt-4 text-lg leading-relaxed">{lead.excerpt}</p>
                <p className="mt-4 text-base text-ink-muted">
                  <time dateTime={lead.publishAt ?? undefined}>{postDate(lead.publishAt)}</time> · {readingMinutes(lead.body)} min read
                </p>
              </div>
            </article>

            {rest.length > 0 && (
              <ul className="mt-16 divide-y divide-line border-y border-line">
                {rest.map((p) => (
                  <li key={p.id} className="grid gap-4 py-8 sm:grid-cols-[12rem_1fr] sm:gap-8">
                    {p.coverUrl ? (
                      <Link href={`/blog/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded" tabIndex={-1} aria-hidden="true">
                        <Image src={p.coverUrl} alt="" fill sizes="(min-width: 640px) 192px, 100vw" className="object-cover" />
                      </Link>
                    ) : (
                      <span className="hidden sm:block" />
                    )}
                    <div>
                      <p className="text-base font-semibold text-sea">{p.category}</p>
                      <h2 className="mt-1 text-left text-2xl leading-snug">
                        <Link href={`/blog/${p.slug}`} className="text-volta hover:underline">
                          {p.title}
                        </Link>
                      </h2>
                      <p className="mt-2 text-lg leading-relaxed">{p.excerpt}</p>
                      <p className="mt-2 text-base text-ink-muted">
                        <time dateTime={p.publishAt ?? undefined}>{postDate(p.publishAt)}</time> · {readingMinutes(p.body)} min read
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  );
}
