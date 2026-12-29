import type { Metadata } from "next";
import { AreaIndex } from "@/components/HomeSections";
import { DirectoryBrowser } from "@/components/DirectoryBrowser";
import { getDirectory } from "@/lib/installers";
import { siteDescription, siteName, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Heat Pump Installers Near Me | MCS-Certified UK Directory",
  },
  description: siteDescription,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const directory = getDirectory();
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteUrl,
    description: siteDescription,
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: siteUrl,
      description:
        "Independent UK directory of MCS-certified heat pump installers. Not affiliated with or endorsed by MCS.",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <DirectoryBrowser
        installers={directory.installers}
        stats={directory.stats}
        counties={directory.groups.map((group) => ({
          name: group.region.name,
          slug: group.region.slug,
        }))}
      />
      <AreaIndex
        groups={directory.groups}
        otherAreas={directory.otherAreas}
        collapsible
        showFacts={false}
      />
    </>
  );
}
