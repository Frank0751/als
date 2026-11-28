import type { Metadata } from "next";
import DashboardView from "@/components/als/views/dashboard-view";
import CatalogGate from "@/components/als/catalog-gate";

export const metadata: Metadata = {
  title: "Staff portal",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <CatalogGate>
      <DashboardView />
    </CatalogGate>
  );
}
