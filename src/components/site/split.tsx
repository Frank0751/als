// Photo beside text. Alternates sides down a page so it never reads as a grid.

import { cn } from "@/lib/utils";

export function Split({
  media,
  children,
  reverse,
  className,
}: {
  media: React.ReactNode;
  children: React.ReactNode;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid items-center gap-8 lg:grid-cols-12 lg:gap-14", className)}>
      <div className={cn("lg:col-span-7", reverse && "lg:order-2")}>{media}</div>
      <div className={cn("lg:col-span-5", reverse && "lg:order-1")}>{children}</div>
    </div>
  );
}

/** Heading inside a split block. Left aligned because it sits beside a photo, not over a section. */
export function SplitTitle({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h3 id={id} className="text-left text-2xl leading-tight text-volta sm:text-3xl">
      {children}
    </h3>
  );
}
