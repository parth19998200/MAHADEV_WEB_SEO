import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mahadevweb.space"),
  title: {
    default: "Free SEO Tool & Website SEO Audit — Mahadevweb",
    template: "%s | Mahadevweb",
  },
  description:
    "Run a free SEO tool and full-site SEO audit on any website. Get a 0-100 score, 24 free SEO tools, real keyword research, and plain-English fixes.",
  keywords: [
    "free seo tool",
    "free seo audit",
    "website seo checker",
    "free keyword research tool",
    "xml sitemap generator",
    "llms.txt generator",
    "technical seo audit",
    "Mahadevweb",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/favicon-logo.png", type: "image/png", sizes: "192x192" }],
    apple: "/favicon-logo.png",
  },
  openGraph: {
    title: "Free SEO Tool & Website SEO Audit — Mahadevweb",
    description:
      "Check your website SEO health in seconds with our free SEO tool. Get a 0-100 score, full-site crawl, 24 SEO tools, and keyword research.",
    url: "https://mahadevweb.space",
    siteName: "Mahadevweb Free SEO Tool",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/favicon-logo.png",
        width: 512,
        height: 512,
        alt: "Mahadevweb Free SEO Tool",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free SEO Tool & Website SEO Audit — Mahadevweb",
    description:
      "Instant free SEO tool with a 0-100 score, 24 SEO utilities, and plain-English fixes.",
    images: ["/favicon-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLdSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Mahadevweb Free SEO Tool",
      url: "https://mahadevweb.space",
      description:
        "Free SEO tool, full-site website crawler, keyword research, and 24 technical SEO utilities.",
    },
    {
      "@type": "SoftwareApplication",
      name: "Mahadevweb Free SEO Tool",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://mahadevweb.space",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      publisher: {
        "@type": "Organization",
        name: "Mahadev Web",
        url: "https://mahadevweb.co.in",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-sky-500 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
