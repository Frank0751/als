"use client";

// Last-resort error screen, used only when the root layout itself fails. It
// renders its own <html> and <body> and cannot rely on the site stylesheet,
// so brand colours are inline: deep sea blue, River Sand, Fingerling Gold.

const SAND = "#F4F0E6";
const VOLTA = "#0B3C5D";
const INK = "#1A1F1E";
const GOLD = "#D4912A";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: SAND,
          color: INK,
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          padding: 16,
        }}
      >
        <main style={{ maxWidth: 520, textAlign: "center" }}>
          <h1 style={{ color: VOLTA, fontFamily: "Georgia, serif", fontSize: 32, fontWeight: 600, margin: "0 0 12px" }}>
            Aquatic Link Solutions
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, margin: "0 0 24px" }}>
            The website hit a problem. Please try again. If it keeps happening, call or WhatsApp us on +233 54 649 3694.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={reset}
              style={{ minHeight: 48, padding: "0 24px", borderRadius: 4, border: "none", background: GOLD, color: INK, fontSize: 16, fontWeight: 600, cursor: "pointer" }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 24px", borderRadius: 4, border: `1px solid ${VOLTA}`, color: VOLTA, fontSize: 16, fontWeight: 600, textDecoration: "none" }}
            >
              Home page
            </a>
          </div>
          {error.digest && <p style={{ marginTop: 20, fontSize: 14, color: "#55605B" }}>Error reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
