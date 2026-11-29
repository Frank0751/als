"use client";

// The ALS logo, used in the header, footer and staff portal.

import Image from "next/image";
import { cn } from "@/lib/utils";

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
