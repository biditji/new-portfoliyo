import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import CustomCursor from "@/components/CustomCursor";
import Navigation from "@/components/Navigation";
import GridOverlay from "@/components/GridOverlay";
import MessagePanel from "@/components/MessagePanel";

// One variable family does all the typographic work: weight and the width
// axis (62 condensed — 125 extended) give the display contrast.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const title = "Bidit Raj — Frontend & Creative Developer";
const description =
  "Bidit Raj is a frontend and creative developer in India building interactive digital experiences where frontend engineering, UI/UX and motion come together.";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title,
  description,
  authors: [{ name: "Bidit Raj" }],
  creator: "Bidit Raj",
  keywords: ["Bidit Raj", "Frontend Developer", "Creative Developer", "React", "Next.js", "GSAP", "UI/UX", "India"],
  openGraph: { title, description, type: "website", siteName: "Bidit Raj", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#050505",
};

/**
 * Runs before first paint:
 * - `js`          JavaScript is available (enables JS-only styling)
 * - `motion`      motion allowed: sticky scroll scenes replace the static layout
 * - `is-loading`  show the preloader and lock scrolling (motion only)
 * - manual scroll restoration so every visit starts at the hero
 */
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion','is-loading');}if('scrollRestoration' in history){history.scrollRestoration='manual';}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll />
        <Preloader />
        <Navigation />
        {children}
        <MessagePanel />
        <CustomCursor />
        <GridOverlay />
      </body>
    </html>
  );
}
