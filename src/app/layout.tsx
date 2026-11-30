import type { Metadata, Viewport } from "next";
import { Google_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

// Google Sans for headings, body and interface (chosen by Frank, 30 Nov 2026).
// next/font downloads it at build time and serves it from this site, so
// visitors' browsers never contact Google. Variable weight 400 to 700 with
// optical sizing; GRAD stays at its default of 0.
const googleSans = Google_Sans({
  subsets: ["latin"],
  variable: "--font-gsans",
  axes: ["opsz"],
  display: "swap",
});

// Set NEXT_PUBLIC_SITE_URL to the live domain once ALS chooses it (CLAUDE.md section 14).
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aquatic Link Solutions | Tilapia fingerlings from Akuse, Ghana",
    template: "%s | Aquatic Link Solutions",
  },
  description:
    "Aquatic Link Solutions produces tilapia fingerlings in Akuse, Eastern Region, raises market-size tilapia in cages on the Volta River, and is opening ALS Academy for free fish farming training. Partnership and investment enquiries welcome.",
  keywords: [
    "tilapia fingerlings Ghana",
    "fish farming Ghana",
    "aquaculture Akuse",
    "ALS fingerlings",
    "Volta River cage farming",
    "fish farm training Ghana",
    "aquaculture investment Ghana",
  ],
  // Favicon and Apple touch icon come from src/app/icon.png and apple-icon.png (the ALS mark)
  openGraph: {
    title: "Aquatic Link Solutions, tilapia fingerlings from Akuse, Ghana",
    description:
      "Tilapia fingerlings from our hatchery in Akuse, Eastern Region, cage grow-out on the Volta River, and ALS Academy training with a focus on women and persons with disabilities.",
    siteName: "Aquatic Link Solutions",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1A2C5B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={googleSans.variable}
    >
      <head>
        {/* Apply the saved text size before first paint so the page does not jump.
            next/script with beforeInteractive avoids React's inline-script warning. */}
        <Script id="als-text-size" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem("als-text-size");if(t&&t!=="normal")document.documentElement.dataset.textSize=t}catch(e){}`}
        </Script>
      </head>
      <body className="antialiased bg-background text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
