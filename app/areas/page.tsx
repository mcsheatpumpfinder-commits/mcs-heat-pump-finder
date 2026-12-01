import type { Metadata } from "next";
import { AreaIndex } from "@/components/HomeSections";
import { getDirectory } from "@/lib/installers";

export const metadata: Metadata = {
  title: { absolute: "MCS Heat Pump Installers by Area | £7,500 BUS Grant Approved" },
  description:
    "Browse verified MCS heat pump installers by region, county and town. Check £7,500 Boiler Upgrade Scheme eligibility and request free local quotes—no spam.",
  alternates: { canonical: "/areas" },
  robots: { index: true, follow: true },
};

export default function AreasPage() {
  const directory = getDirectory();

  return (
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">Areas</p>
        <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
          MCS Heat Pump Installers by Area
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
          Compare verified MCS installers by region, county and town. Open an area to check the £7,500
          Boiler Upgrade Scheme and request free local quotes.
        </p>
      </div>
      <AreaIndex groups={directory.groups} otherAreas={directory.otherAreas} heading={null} intro={null} />
    </div>
  );
}
