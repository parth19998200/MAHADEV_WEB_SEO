import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free SEO Keyword Research Tool",
  description:
    "Free SEO keyword research tool pulling real keywords from Google, Bing, and YouTube with demand scores, search intent, competition & CSV export.",
  keywords: [
    "free seo tool",
    "free keyword research tool",
    "google keyword generator",
    "seo keyword finder",
    "keyword demand score",
  ],
  alternates: {
    canonical: "/keywords",
  },
};

export default function KeywordsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
