import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { JsonLd } from "@/components/json-ld";
import { Providers } from "@/components/providers";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const description =
  "Full stack developer with 5+ years shipping scalable products end to end. React, Next.js, Node.js, Python, PostgreSQL, AWS and GCP. Based in Melbourne, Australia.";

export const metadata: Metadata = {
  metadataBase: new URL("https://lewiswang.com.au"),
  title: {
    default: "Zane Wang | Senior Software & AI Engineer",
    template: "%s | Zane Wang",
  },
  description,
  authors: [{ name: "Zian Wang", url: "https://lewiswang.com.au" }],
  creator: "Zian Wang",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://lewiswang.com.au",
    title: "Zane Wang | Senior Software & AI Engineer",
    description,
    siteName: "Zane Wang",
    locale: "en_AU",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Zane Wang, Senior Software & AI Engineer in Melbourne",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zane Wang | Senior Software & AI Engineer",
    description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#111110",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${schibsted.variable} ${jetbrainsMono.variable} antialiased`}>
      <body className="bg-sand-1 font-grotesk text-sand-12">
        <Providers>{children}</Providers>
        <JsonLd />
      </body>
    </html>
  );
}
