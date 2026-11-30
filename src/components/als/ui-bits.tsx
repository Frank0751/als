"use client";

// The ALS logo, used in the header, footer and staff portal.

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * ALS logo: the 3D version supplied 30 Nov 2026. The files in public/brand
 * were cut from the 2000px original as lossless PNGs at 4 to 5 times their
 * display size, and are served `unoptimized` so Next.js never re-compresses
 * them. The header uses the square mark (drop, fish and hand) beside the
 * name; `full` shows the complete logo with its lettering.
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
      // The logo's backdrop is white, so on dark surfaces it sits on a white tile
      <span className="inline-block rounded bg-white p-3">
        <Image
          src="/brand/als-logo.png"
          width={520}
          height={658}
          alt="Aquatic Link Solutions (ALS) logo"
          unoptimized
          style={{ width: size, height: "auto" }}
          className="select-none"
        />
      </span>
    );
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Image src="/brand/als-mark.png" width={176} height={176} alt="" aria-hidden="true" unoptimized priority style={{ width: size, height: size }} />
      {withText && (
        // Stacked as requested by ALS (30 Nov 2026): "Aquatic Link" over
        // "Solutions", in subtle 3D on light backgrounds (.wordmark-3d)
        <span
          className={cn(
            "flex flex-col font-serif text-lg font-semibold leading-[1.05] tracking-tight sm:text-xl",
            light ? "text-sand" : "wordmark-3d"
          )}
        >
          <span>Aquatic Link</span>
          <span>Solutions</span>
        </span>
      )}
    </span>
  );
}
