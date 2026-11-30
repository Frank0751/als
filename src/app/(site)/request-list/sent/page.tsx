import type { Metadata } from "next";
import { ALS } from "@/content/als";
import { PageHeader } from "@/components/site/primitives";
import RequestSent from "@/components/site/request-sent";

export const metadata: Metadata = {
  title: "Request saved",
  robots: { index: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order = "" } = await searchParams;
  return (
    <>
      <PageHeader title="Request saved" />
      <div className="container-als pb-24">
        <RequestSent orderNumber={order} alsPhone={ALS.phone} />
      </div>
    </>
  );
}
