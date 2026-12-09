import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "24 Free SEO Tools — Sitemap, llms.txt & Schema",
  description:
    "Use 24 free SEO tools by Mahadevweb: XML Sitemap generator, llms.txt generator, broken link checker, robots.txt, meta tags, JSON-LD schema & AI tools.",
  keywords: [
    "free seo tool",
    "24 free seo tools",
    "xml sitemap generator",
    "llms.txt generator",
    "free broken link checker",
    "json-ld schema generator",
  ],
  alternates: {
    canonical: "/tools",
  },
};

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
