import type { Metadata } from "next";
import { FeaturedPlacement } from "@/components/FeaturedPlacement";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: "Featured placement",
  description:
    "Compare a free MCS installer listing with Featured placement. The first 20 installers lock in £39 a month or £349 a year for life. After that, the standard rate is £79 a month.",
  alternates: { canonical: "/featured-placement" },
};

export default function FeaturedPlacementPage() {
  const listings = getDirectory().installers.map((installer) => ({
    slug: installer.slug,
    name: installer.name,
  }));

  return <FeaturedPlacement listings={listings} />;
}
