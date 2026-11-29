"use client";

// Shared small UI pieces for the ALS platform

import Image from "next/image";
import { Star, Fish, Package, GraduationCap, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { statusColor, statusLabel } from "@/lib/als/format";

/**
 * ALS logo (supplied 29 Nov 2026). The header uses the square mark (drop, fish
 * and hand) beside the name, because the lettering inside the full logo is
 * too small to read at header size. `full` shows the complete logo tile.
 */
export function Logo({
  size = 44,
  withText = true,
  light = false,
  full = false,
}: {
  size?: number;
  withText?: boolean;
  light?: boolean;
  full?: boolean;
}) {
  if (full)
    return (
      <Image
        src="/brand/als-logo.png"
        width={783}
        height={1011}
        alt="Aquatic Link Solutions (ALS) logo"
        sizes={`${size}px`}
        style={{ width: size, height: "auto" }}
        className="select-none"
      />
    );
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Image src="/brand/als-mark.png" width={512} height={512} alt="" aria-hidden="true" sizes={`${size}px`} style={{ width: size, height: size }} priority />
      {withText && (
        <span
          className={cn(
            "font-serif text-[1.05rem] font-semibold leading-tight tracking-tight sm:text-lg",
            light ? "text-sand" : "text-volta"
          )}
        >
          Aquatic Link Solutions
        </span>
      )}
    </span>
  );
}

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= rating ? "fill-amber-400 text-amber-400" : "fill-stone-200 text-stone-200"}
        />
      ))}
    </span>
  );
}

const KIND_ICONS: Record<string, typeof Fish> = { FINGERLING: Fish, MARKET: Package, TRAINING: GraduationCap };

export function ProductImage({
  src,
  alt,
  kind,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  kind?: string;
  className?: string;
}) {
  const Icon = (kind && KIND_ICONS[kind]) || ImageIcon;
  if (!src) {
    return (
      <div className={cn("flex items-center justify-center bg-teal-50 text-teal-600", className)}>
        <Icon className="h-10 w-10 opacity-60" aria-hidden="true" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("object-cover", className)}
      onError={(e) => {
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        statusColor(status),
        className
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-8 text-center sm:mb-10">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h2>
      {sub && <p className="mx-auto mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground">{sub}</p>}
    </div>
  );
}

// Shown while the catalog loads: mirrors the home page shape so the first
// paint feels like the page is arriving, not that it is missing.
export function CatalogSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="relative">
        <div className="skeleton h-64 w-full sm:h-80" />
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="skeleton h-9 w-3/4 max-w-xl rounded" />
          <div className="skeleton mt-3 h-4 w-2/3 max-w-lg rounded" />
          <div className="mt-6 flex gap-3">
            <div className="skeleton h-12 w-44 rounded" />
            <div className="skeleton h-12 w-44 rounded" />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="skeleton mx-auto h-7 w-64 rounded" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded border bg-[#FDFCF8] p-4">
              <div className="skeleton h-40 w-full rounded" />
              <div className="skeleton mt-4 h-4 w-3/4 rounded" />
              <div className="skeleton mt-2 h-4 w-1/2 rounded" />
              <div className="skeleton mt-4 h-10 w-full rounded" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only" role="status">Loading Aquatic Link Solutions, one moment.</span>
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-muted-foreground" role="status">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" aria-hidden="true" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function StockPill({ stock, unit }: { stock: number; unit: string }) {
  if (stock <= 0)
    return <span className="inline-flex items-center rounded bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-semibold text-red-700">Out of stock</span>;
  if (stock < 20)
    return <span className="inline-flex items-center rounded bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Only {stock} left</span>;
  return (
    <span className="inline-flex items-center rounded bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
      {stock.toLocaleString()} in stock
    </span>
  );
}
