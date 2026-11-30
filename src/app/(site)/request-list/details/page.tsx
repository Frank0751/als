import type { Metadata } from "next";
import { PageHeader } from "@/components/site/primitives";
import RequestDetails from "@/components/site/request-details";

export const metadata: Metadata = {
  title: "Your details",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Your details" intro="No account needed. ALS uses these to confirm your request with you." />
      <div className="container-als pb-24">
        <RequestDetails />
      </div>
    </>
  );
}
