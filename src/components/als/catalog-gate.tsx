"use client";

// Wraps prototype views that still read the client-side catalogue
// (marketplace, training, apply, FAQs, request list, admin). Server-rendered
// pages do not use it, so their content is in the HTML from the first byte.

import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogProvider, useCatalog } from "./catalog-context";
import { CatalogSkeleton } from "./ui-bits";

function Gate({ children }: { children: React.ReactNode }) {
  const { catalog, error } = useCatalog();
  if (!catalog && !error) return <CatalogSkeleton />;
  if (error && !catalog)
    return (
      <div className="container-als max-w-md py-20 text-center">
        <PackageSearch className="mx-auto h-10 w-10 text-volta" aria-hidden="true" />
        <p className="mt-4 text-center font-semibold">This page could not load.</p>
        <p className="mt-1 text-center text-sm text-ink-muted">{error}</p>
        <Button variant="outline" className="mt-6 rounded border-volta text-volta hover:bg-teal-50" onClick={() => window.location.reload()}>
          Reload the page
        </Button>
      </div>
    );
  return <>{children}</>;
}

export default function CatalogGate({ children }: { children: React.ReactNode }) {
  return (
    <CatalogProvider>
      <Gate>{children}</Gate>
    </CatalogProvider>
  );
}
