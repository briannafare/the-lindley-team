import type { MetadataRoute } from "next";
import { neighborhoods } from "@/lib/neighborhoods";
import { CALCULATOR_TOOLS } from "@/lib/calculator-tools";
import { getAiPages } from "@/lib/ai-search-pages";
import { getIssues } from "@/lib/market-read";
import { sanityFetch } from "@/sanity/lib/fetch";
import { sitemapQuery } from "@/sanity/lib/queries";

// Blog posts publish without a deploy, so the sitemap must refresh like the blog does:
// every 10 minutes, and at once when the Sanity webhook busts the "posts" tag.
export const revalidate = 600;

const BASE = "https://thelindleyteam.com";

// Mortgage service pages (individual static routes under /services/*)
const SERVICE_SLUGS = [
  "purchase",
  "refinance",
  "divorce-lending",
  "fha",
  "va",
  "jumbo",
  "heloc",
  "cash-out",
  "investment",
  "reverse-mortgage",
  "conventional",
  "usda",
  "new-construction",
  "bank-statement",
  "dscr",
  "down-payment-assistance",
];

const STATIC = [
  { path: "", priority: 1.0, freq: "weekly" as const },
  { path: "/about", priority: 0.8, freq: "monthly" as const },
  { path: "/services", priority: 0.9, freq: "weekly" as const },
  { path: "/neighborhoods", priority: 0.9, freq: "weekly" as const },
  { path: "/blog", priority: 0.7, freq: "weekly" as const },
  { path: "/calculator", priority: 0.6, freq: "monthly" as const },
  { path: "/calculators", priority: 0.8, freq: "monthly" as const },
  { path: "/contact", priority: 0.8, freq: "monthly" as const },
  // /apply 307s straight to an application, so the picker is what belongs in the sitemap.
  { path: "/apply/choose", priority: 0.8, freq: "monthly" as const },
  { path: "/first-time-buyer", priority: 0.9, freq: "monthly" as const },
  { path: "/market-read", priority: 0.6, freq: "monthly" as const },
  { path: "/privacy", priority: 0.3, freq: "yearly" as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogPosts = await sanityFetch<
    { slug: string; date: string; updatedAt?: string }[]
  >({ query: sitemapQuery, tags: ["posts"] });

  const now = new Date();

  const staticRoutes = STATIC.map((s) => ({
    url: `${BASE}${s.path}`,
    lastModified: now,
    changeFrequency: s.freq,
    priority: s.priority,
  }));

  // Pages with copy from content/ai-search carry their real "last updated" date.
  const aiPages = getAiPages();
  const aiUpdated = (path: string) => aiPages.find((p) => p.path === path)?.updated;

  const serviceRoutes = SERVICE_SLUGS.map((slug) => ({
    url: `${BASE}/services/${slug}`,
    lastModified: aiUpdated(`/services/${slug}`) ? new Date(aiUpdated(`/services/${slug}`)!) : now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const compareRoutes = aiPages
    .filter((p) => p.kind === "compare")
    .map((p) => ({
      url: `${BASE}${p.path}`,
      lastModified: new Date(p.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  const neighborhoodRoutes = neighborhoods.map((n) => ({
    url: `${BASE}/neighborhoods/${n.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const calculatorRoutes = CALCULATOR_TOOLS.map((t) => ({
    url: `${BASE}/calculators/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogRoutes = blogPosts.map((p) => ({
    url: `${BASE}/blog/${p.slug}`,
    lastModified: p.date ? new Date(p.date) : now,
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  const marketReadRoutes = getIssues().map((i) => ({
    url: `${BASE}/market-read/${i.month}`,
    lastModified: new Date(i.published),
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...marketReadRoutes, ...serviceRoutes, ...compareRoutes, ...calculatorRoutes, ...neighborhoodRoutes, ...blogRoutes];
}
