import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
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
const HEADLINE = "Aercrist";
const DESCRIPTION = "Custom ASICs for companies that build their own AI models. Faster inference, with your IP protected in silicon.";
const SITE_URL = "https://aercrist.com";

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
  },
  twitter: {
    card: "summary",
    title: HEADLINE,
    description: DESCRIPTION,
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
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
