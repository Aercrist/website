import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { MotionRoot } from "@/components/silicon/fx/MotionRoot";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const ibmSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-ibm-sans",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-ibm-mono",
});

const TITLE = "Aercrist";
const HEADLINE = "Aercrist | Neuromorphic cores for large language models";
const DESCRIPTION =
  "Aercrist designs neuromorphic cores for large language models: one at a time, or a new one every three months. They are designed to use 10–1000x less power, and to make models hard to copy.";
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
      <body className="silicon min-h-dvh bg-si-bg font-[family-name:var(--font-ibm-sans)] text-si-fg antialiased">
        <MotionRoot>
          <SiteHeader />
          {children}
        </MotionRoot>
      </body>
    </html>
  );
}
