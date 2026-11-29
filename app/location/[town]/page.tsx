import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HomeownerGuide } from "@/components/HomeownerGuide";
import { InstallerCard } from "@/components/InstallerCard";
import { LocationQuote } from "@/components/LocationQuote";
import { PageSkeleton } from "@/components/PageSkeleton";
import { getArea, getDirectory, getInstallersForArea } from "@/lib/installers";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { areas } = getDirectory();
  if (areas.length === 0) return [{ town: "directory" }];
  return areas.map((area) => ({ town: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ town: string }>;
}): Promise<Metadata> {
  const { town } = await params;
  const area = getArea(town);
  if (!area) notFound();
  return {
    title: `Heat pump installers in ${area.name}`,
    description: `${area.count} MCS air source heat pump installers serving ${area.name}, including who offers the £7,500 Boiler Upgrade Scheme grant.`,
  };
}

export default function LocationRoute({ params }: { params: Promise<{ town: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LocationPage params={params} />
    </Suspense>
  );
}

async function LocationPage({ params }: { params: Promise<{ town: string }> }) {
  const { town } = await params;
  const area = getArea(town);
  if (!area) notFound();
  const directory = getDirectory();
  const installers = getInstallersForArea(area);
  const county = directory.groups.find((group) => group.region.slug === area.slug);
  const intro =
    area.kind === "region"
      ? `Installers who list ${area.name} as their region, or who name it in their coverage.`
      : `Installers based in ${area.name}, plus firms that say they work there.`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-moss-deep hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/#areas" className="font-semibold text-moss-deep hover:underline">
              Areas
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink">{area.name}</li>
        </ol>
      </nav>

      <h1 className="mt-6 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
        Air source heat pump installers in {area.name}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">{intro}</p>
      <p className="mt-3 text-sm font-semibold text-ink">
        {installers.length === 1 ? "1 installer" : `${installers.length} installers`}
        {installers.some((installer) => installer.featured)
          ? " · Featured listings are pinned first"
          : ""}
      </p>
      <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <LocationQuote town={area.name} />
        <Link href="/grant-checker" className="text-sm font-semibold text-moss-deep hover:underline">
          Check the grant
        </Link>
        <Link href="/calculator" className="text-sm font-semibold text-moss-deep hover:underline">
          Estimate running cost
        </Link>
        {county ? (
          <Link
            href={`/county/${county.region.slug}`}
            className="text-sm font-semibold text-moss-deep hover:underline"
          >
            {area.name} county guide
          </Link>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {installers.map((installer) => (
          <InstallerCard key={installer.slug} installer={installer} />
        ))}
      </div>

      <div className="mt-10">
        <HomeownerGuide place={area.name} />
      </div>
    </div>
  );
}
