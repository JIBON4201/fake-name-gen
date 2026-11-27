import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
const SITE_TITLE = "Fake Name Generator – Free Random Fake Name Generator for USA, UK & Italy";
const SITE_DESCRIPTION =
  "Generate fake names for free with AI. Fake name generator for USA, UK, Italy, Canada, Australia, Germany, France, Spain, Brazil, Japan, India and more. Choose male or female, select a country, and instantly generate random fake names. Fake names generator for any gender, quantity 1 to 50.";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords:
    "fake name generator, fake names generator, fake name generate, italy fake name generator, fake name generator america, fake name generator female usa, fake name generator us female, fake names generator us, fake country name generator, generate fake name generator, fake name generator.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: "Fake Name Generator",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <head>
        <meta name="google-site-verification" content="0GDeDF84F2MqU6LjqWzbeXS37EOJCWbGHUYWp3VfcSA" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
