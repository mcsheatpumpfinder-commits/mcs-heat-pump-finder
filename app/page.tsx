import { AreaIndex } from "@/components/HomeSections";
import { DirectoryBrowser } from "@/components/DirectoryBrowser";
import { getDirectory } from "@/lib/installers";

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
      <AreaIndex groups={directory.groups} otherAreas={directory.otherAreas} />
    </>
  );
}
