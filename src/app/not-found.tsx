import type { Metadata } from "next";
import SiteShell from "@/components/als/site-shell";
import NotFoundContent from "@/components/site/not-found-content";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

// Unknown URLs land outside the (site) group, so wrap the shell here too.
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundContent />
    </SiteShell>
  );
}
