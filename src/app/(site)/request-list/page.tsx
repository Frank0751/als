import type { Metadata } from "next";
import { PageHeader } from "@/components/site/primitives";
import RequestList from "@/components/site/request-list";

export const metadata: Metadata = {
  title: "Your request list",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Your request list" intro="Check quantities, then add your details and send the request to ALS on WhatsApp." />
      <div className="container-als pb-24">
        <RequestList />
      </div>
    </>
  );
}
