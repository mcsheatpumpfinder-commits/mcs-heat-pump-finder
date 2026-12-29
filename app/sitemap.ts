import type { MetadataRoute } from "next";
import { AREA_ALIASES, AREA_INDEX_MINIMUM, areaHref } from "@/lib/area-seo";
import { getDirectory } from "@/lib/installers";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const lastModified = new Date("2026-12-29");

export default function sitemap(): MetadataRoute.Sitemap {
  const { installers, areas } = getDirectory();

  const pages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/areas`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/grant-checker`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/calculator`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/featured-placement`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  // Company profiles are served at /installer/[slug]. There is no /company/[slug] route.
  for (const installer of installers) {
    pages.push({
      url: `${siteUrl}/installer/${installer.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: installer.featured ? 0.7 : 0.6,
    });
  }

  for (const area of areas) {
    if (area.count < AREA_INDEX_MINIMUM) continue;
    if (area.slug in AREA_ALIASES) continue;
    pages.push({
      url: `${siteUrl}${areaHref(area.slug)}`,
      lastModified,
      changeFrequency: "weekly",
      priority: area.kind === "region" ? 0.85 : 0.8,
    });
  }

  return pages;
}
