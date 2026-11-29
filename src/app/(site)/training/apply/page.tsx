import type { Metadata } from "next";
import ApplyView from "@/components/als/views/apply-view";
import CatalogGate from "@/components/als/catalog-gate";

export const metadata: Metadata = {
  title: "Register for ALS Academy",
  description: "Register your interest in ALS Academy fish farming training, on the farm in Akuse or online.",
  alternates: { canonical: "/training/apply" },
};

export default function Page() {
  return (
    <CatalogGate>
      <ApplyView />
    </CatalogGate>
  );
}
