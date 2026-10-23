import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const ibmSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-ibm-sans",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-ibm-mono",
});

const TITLE = "Aercrist";
const HEADLINE = "Aercrist | Your model, sealed in a core";
const DESCRIPTION =
  "Aercrist designs brain-inspired chips that carry an AI lab's model, with no weights file to hand over, and ships a new core every three months.";
const SITE_URL = "https://aercrist.com";
const SHARE_IMAGE = "/aercrist-card.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HEADLINE,
    template: "%s | Aercrist",
  },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    siteName: TITLE,
    title: HEADLINE,
    description: DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: SHARE_IMAGE,
        width: 1200,
        height: 630,
        alt: DESCRIPTION,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HEADLINE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ibmSans.variable} ${ibmMono.variable}`}>
      <body className="silicon">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
