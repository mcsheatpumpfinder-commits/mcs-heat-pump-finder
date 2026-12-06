import type { Metadata } from "next";
import { AreaIndex } from "@/components/HomeSections";
import { DirectoryBrowser } from "@/components/DirectoryBrowser";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: {
    absolute: "MCS Heat Pump Finder | Compare UK Heat Pump Installers & Heating Specialists",
  },
};

export default function HomePage() {
  const directory = getDirectory();

  return (
    <>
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
