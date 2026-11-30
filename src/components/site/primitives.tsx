// Shared building blocks for the public pages (CLAUDE.md section 8).
// Server components: no client JavaScript unless a page adds an island.

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Tone = "sand" | "paper" | "volta";

const toneClass: Record<Tone, string> = {
  sand: "bg-sand text-ink",
  paper: "bg-paper text-ink border-y border-line",
  volta: "surface-dark bg-volta text-sand",
};

/** One page section: generous vertical rhythm, one heading, then content. */
export function Section({
  tone = "sand",
  className,
  innerClassName,
  labelledBy,
  children,
}: {
  tone?: Tone;
  className?: string;
  innerClassName?: string;
  labelledBy?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} className={cn("section-y", toneClass[tone], className)}>
      <div className={cn("container-als", innerClassName)}>{children}</div>
    </section>
  );
}

/** Centred section title with an optional one- or two-line lead. */
export function SectionHeading({
  id,
  title,
  lead,
  tone = "light",
  className,
}: {
  id?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={cn("mx-auto mb-10 max-w-2xl sm:mb-12", className)}>
      <h2 id={id} className={cn("text-3xl leading-tight sm:text-4xl", tone === "dark" ? "text-sand" : "text-volta")}>
        {title}
      </h2>
      {lead && (
        <p className={cn("mt-4 text-center text-lg leading-relaxed", tone === "dark" ? "text-teal-100" : "text-ink-muted")}>
          {lead}
        </p>
      )}
    </div>
  );
}

/** Page title and a short plain introduction. Every page starts with one. */
export function PageHeader({ title, intro, children }: { title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="container-als pb-10 pt-12 sm:pb-14 sm:pt-20">
      <h1 className="mx-auto max-w-3xl text-4xl leading-[1.1] text-volta sm:text-5xl">{title}</h1>
      {intro && <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-ink-muted sm:text-xl">{intro}</p>}
      {children}
    </header>
  );
}

type ButtonVariant = "primary" | "secondary" | "on-dark" | "whatsapp";

const buttonClass: Record<ButtonVariant, string> = {
  primary: "bg-action text-white hover:bg-action-hover",
  secondary: "border border-volta text-volta hover:bg-teal-50",
  "on-dark": "border border-sky text-sand hover:bg-teal-900",
  whatsapp: "wa-green text-white",
};

/** A link that looks like a button. External links open in a new tab and say so. */
export function ButtonLink({
  href,
  variant = "primary",
  external,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = cn(
    // press-feedback: a 1px press on tap, none for reduced motion
    "inline-flex min-h-12 items-center justify-center gap-2 rounded px-6 text-base font-semibold transition-[color,background-color,transform] duration-150 active:translate-y-px motion-reduce:active:translate-y-0",
    buttonClass[variant],
    className
  );
  if (external || /^(https?:|tel:|mailto:)/.test(href)) {
    const newTab = /^https?:/.test(href);
    return (
      <a href={href} className={cls} {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/**
 * Underlined text link. Inside a sentence it flows with the text; `standalone`
 * gives a link on its own line a 44px tap target (WCAG 2.5.8).
 */
export function TextLink({
  href,
  standalone,
  className,
  children,
}: {
  href: string;
  standalone?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = cn(
    "font-semibold text-volta underline decoration-action decoration-2 underline-offset-4 hover:decoration-volta",
    standalone && "inline-flex min-h-11 items-center text-lg",
    className
  );
  if (/^(https?:|tel:|mailto:)/.test(href)) {
    const newTab = /^https?:/.test(href);
    return (
      <a href={href} className={cls} {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
        {children}
        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/**
 * A fact we do not have yet. Renders "[TO CONFIRM: ...]" so it is obvious on
 * screen and easy to find with a search before launch (CLAUDE.md section 8).
 */
export function ToConfirm({ children, block }: { children: React.ReactNode; block?: boolean }) {
  const cls =
    "rounded-sm border border-dashed border-gold-ink/60 bg-amber-50 px-1.5 font-medium text-gold-ink [font-variant-numeric:normal]";
  if (block) return <p className={cn(cls, "px-4 py-3 leading-relaxed")}>[TO CONFIRM: {children}]</p>;
  return <span className={cls}>[TO CONFIRM: {children}]</span>;
}

/**
 * Photograph with real alt text. `placeholder` marks a stand-in image with a
 * visible label until ALS supplies its own photo.
 */
export function Photo({
  src,
  width,
  height,
  alt,
  placeholder,
  priority,
  sizes = "100vw",
  className,
  imgClassName,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  placeholder?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <figure className={cn("relative overflow-hidden rounded", className)}>
      <Image
        src={src}
        width={width}
        height={height}
        alt={alt}
        priority={priority}
        sizes={sizes}
        className={cn("h-full w-full object-cover", imgClassName)}
      />
      {placeholder && (
        <figcaption className="absolute bottom-2 left-2 right-2 sm:right-auto">
          <span className="inline-block rounded-sm bg-paper/95 px-2 py-1 text-xs font-medium text-gold-ink">
            [TO CONFIRM: replace with ALS photo of {placeholder}]
          </span>
        </figcaption>
      )}
    </figure>
  );
}
