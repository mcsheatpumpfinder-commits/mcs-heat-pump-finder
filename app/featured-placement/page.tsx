import type { Metadata } from "next";
import { FeaturedPlacement } from "@/components/FeaturedPlacement";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: "Featured placement",
  description:
    "Compare a free MCS installer listing with Featured placement at £39 a month. Featured partners are pinned to the top and can link to their website.",
};

export default function FeaturedPlacementPage() {
  const listings = getDirectory().installers.map((installer) => ({
    slug: installer.slug,
    name: installer.name,
  }));

  return <FeaturedPlacement listings={listings} />;
}
