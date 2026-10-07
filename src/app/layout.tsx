import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { MotionRoot } from "@/components/silicon/fx/MotionRoot";
import { SiteFooter } from "@/components/SiteFooter";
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
const DESCRIPTION =
  "Custom AI chips, 10–1,000× more efficient than general-purpose processors. We design the neural network and the chip together, starting with drones.";
const SITE_URL = "https://aercrist.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Aercrist",
  },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    siteName: TITLE,
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: "/aercrist-card.jpg",
        width: 1200,
        height: 630,
        alt: "Aercrist: custom AI chips, 10–1,000× more efficient than general-purpose processors",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/aercrist-card.jpg"],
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
          <SiteFooter />
        </MotionRoot>
      </body>
    </html>
  );
}
