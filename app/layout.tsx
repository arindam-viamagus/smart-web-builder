import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, Noto_Sans_Devanagari, Noto_Sans_Kannada, Noto_Sans_Malayalam, Noto_Sans_Tamil, Noto_Sans_Telugu } from "next/font/google";
import { Suspense } from "react";
import { DraftLayer } from "@/components/draft/DraftLayer";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { FooterSkeleton } from "@/components/site/PageSkeleton";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSite, isDraftMode } from "@/lib/content/current";
import { ORG, SITE_URL } from "@/lib/seo/config";
import "@/components/blocks/tokens.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });
// Only downloaded on pages that contain these scripts (MITC and Fair Practice Code translations).
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-deva" });
const knda = Noto_Sans_Kannada({ subsets: ["kannada"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-knda" });
const taml = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-taml" });
const telu = Noto_Sans_Telugu({ subsets: ["telugu"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-telu" });
const mlym = Noto_Sans_Malayalam({ subsets: ["malayalam"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-mlym" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Sahayya Finserve", template: "%s – Sahayya Finserve" },
  description: "Sahayya Finserve offers loans against property, home loans and construction loans for self-employed customers.",
  applicationName: ORG.name,
  authors: [{ name: ORG.legalName, url: SITE_URL }],
  creator: ORG.legalName,
  publisher: ORG.legalName,
  category: "finance",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: "website", siteName: ORG.name, locale: "en_IN", images: [{ url: ORG.image, alt: ORG.name }] },
  twitter: { card: "summary_large_image" },
  // The draft preview must never appear in search results; the live site is fully indexable.
  robots: isDraftMode()
    ? { index: false, follow: false, googleBot: { index: false, follow: false } }
    : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  alternates: { types: { "text/plain": [{ url: "/llms.txt", title: "Summary of this site for AI assistants" }] } },
};

async function Header() {
  return <SiteHeader site={await getSite()} />;
}
async function Footer() {
  return <SiteFooter site={await getSite()} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [bricolage, jakarta, deva, knda, taml, telu, mlym].map((f) => f.variable).join(" ");
  return (
    <html lang="en-IN" className={`${fonts} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Suspense fallback={<div className="h-32 bg-surface-inverse-deep" />}>
          <Header />
        </Suspense>
        <main id="main" className="flex-1">
          <MotionProvider>{children}</MotionProvider>
        </main>
        <Suspense fallback={<FooterSkeleton />}>
          <Footer />
        </Suspense>
        {isDraftMode() && <DraftLayer />}
      </body>
    </html>
  );
}
