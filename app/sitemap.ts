import type { MetadataRoute } from "next";
import { getDirectory } from "@/lib/installers";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { installers, areas } = getDirectory();
  const lastModified = new Date();

  const pages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/upgrade`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  for (const area of areas) {
    pages.push({
      url: `${siteUrl}/location/${area.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const installer of installers) {
    pages.push({
      url: `${siteUrl}/installer/${installer.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: installer.featured ? 0.7 : 0.6,
    });
  }

  return pages;
}
