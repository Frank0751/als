"use client";

// Error screen inside the site layout, so the header and footer stay
// (ui-ux-pro-max: error-recovery). A refresh usually fixes it after an update.

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[ALS] page error:", error);
  }, [error]);

  return (
    <section className="container-als section-y">
      <h1 className="text-4xl text-volta sm:text-5xl">This page did not load</h1>
      <p className="mx-auto mt-5 max-w-xl text-center text-lg leading-relaxed">
        Something went wrong on our side. Trying again usually fixes it. Anything you were sending has not been lost if
        you saw a reference number.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-12 items-center rounded bg-action px-6 text-base font-semibold text-white hover:bg-action-hover"
        >
          Try again
        </button>
        <Link href="/" className="inline-flex min-h-12 items-center rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50">
          Go to the home page
        </Link>
      </div>
      {error.digest && <p className="mt-6 text-center text-sm text-ink-muted">Error reference: {error.digest}</p>}
    </section>
  );
}
