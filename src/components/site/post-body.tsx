// Renders a blog post's Markdown body. Used by the public article page and
// the admin preview, so both look the same. Raw HTML in the Markdown is not
// rendered (react-markdown default), which keeps posts safe.
//
// An image written as ![alt text](/blog/photo.jpg "Caption") becomes a figure
// with the title as its caption.

import ReactMarkdown from "react-markdown";

export default function PostBody({ markdown }: { markdown: string }) {
  return (
    <div className="post-body text-lg leading-relaxed">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h2 className="mt-12 text-left text-3xl leading-tight text-volta">{children}</h2>,
          h2: ({ children }) => <h2 className="mt-12 text-left text-3xl leading-tight text-volta">{children}</h2>,
          h3: ({ children }) => <h3 className="mt-8 text-left text-2xl leading-snug text-volta">{children}</h3>,
          // An image on its own line arrives wrapped in <p>; a <figure> may not sit inside <p>
          p: ({ node, children }) => {
            const kids = node?.children ?? [];
            if (kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "img") return <>{children}</>;
            return <p className="mt-5">{children}</p>;
          },
          ul: ({ children }) => <ul className="mt-5 list-disc space-y-3 pl-6 marker:text-sea">{children}</ul>,
          ol: ({ children }) => <ol className="mt-5 list-decimal space-y-3 pl-6 marker:text-sea">{children}</ol>,
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
          blockquote: ({ children }) => <blockquote className="mt-6 border-l-4 border-sea pl-5 text-xl text-volta">{children}</blockquote>,
          a: ({ href, children }) => {
            const external = href && /^https?:/.test(href);
            return (
              <a
                href={href}
                className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4 hover:decoration-volta"
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {children}
                {external && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            );
          },
          img: ({ src, alt, title }) => (
            <figure className="mx-auto mt-8 max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded object-cover" />
              {title && <figcaption className="mt-2 text-center text-base text-ink-muted">{title}</figcaption>}
            </figure>
          ),
          hr: () => <hr className="my-10 border-line" />,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
