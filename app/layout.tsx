import type { Metadata } from "next";
import { Fira_Sans, Noto_Sans_Devanagari, Noto_Sans_Kannada, Noto_Sans_Malayalam, Noto_Sans_Tamil, Noto_Sans_Telugu } from "next/font/google";
import { Suspense } from "react";
import { DraftLayer } from "@/components/draft/DraftLayer";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { FooterSkeleton } from "@/components/site/PageSkeleton";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSite, isDraftMode } from "@/lib/content/current";
import "@/components/blocks/tokens.css";

const fira = Fira_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-fira", display: "swap" });
// Only downloaded on pages that contain these scripts (MITC and Fair Practice Code translations).
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-deva" });
const knda = Noto_Sans_Kannada({ subsets: ["kannada"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-knda" });
const taml = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-taml" });
const telu = Noto_Sans_Telugu({ subsets: ["telugu"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-telu" });
const mlym = Noto_Sans_Malayalam({ subsets: ["malayalam"], weight: ["400", "600"], display: "swap", preload: false, variable: "--font-noto-mlym" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sahayyafinserve.com"),
  title: { default: "Sahayya Finserve", template: "%s – Sahayya Finserve" },
  description: "Sahayya Finserve offers loans against property, home loans and construction loans for self-employed customers.",
};

async function Header() {
  return <SiteHeader site={await getSite()} />;
}
async function Footer() {
  return <SiteFooter site={await getSite()} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [fira, deva, knda, taml, telu, mlym].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={`${fonts} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <Suspense fallback={<div className="h-header border-b border-line" />}>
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
