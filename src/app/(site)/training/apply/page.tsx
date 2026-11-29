import type { Metadata } from "next";
import { ACADEMY, ALS } from "@/content/als";
import { PageHeader } from "@/components/site/primitives";
import ApplyForm from "@/components/site/apply-form";
import { getOpenSessions, sessionDates } from "@/lib/als/sessions";

export const metadata: Metadata = {
  title: "Register for ALS Academy",
  description: "Register for free ALS Academy fish farming training, on the farm in Akuse or online.",
  alternates: { canonical: "/training/apply" },
};

// Open farm dates change in the admin portal, so render per request.
export const dynamic = "force-dynamic";

export default async function ApplyPage() {
  const sessions = (await getOpenSessions()).map((s) => ({
    id: s.id,
    label: sessionDates(s.startsOn, s.endsOn),
    location: s.location,
    full: s.full,
    seatsLeft: Math.max(0, s.seats - s.taken),
  }));

  return (
    <>
      <PageHeader
        title="Register for ALS Academy"
        intro={`${ACADEMY.free} We will contact you when enrolment opens.`}
      />
      <div className="container-als max-w-3xl pb-24">
        <ApplyForm sessions={sessions} alsPhone={ALS.phone} />
      </div>
    </>
  );
}
