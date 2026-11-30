import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HomeownerGuide } from "@/components/HomeownerGuide";
import { InstallerCard } from "@/components/InstallerCard";
import { LocationQuote } from "@/components/LocationQuote";
import { PageSkeleton } from "@/components/PageSkeleton";
import {
  getIndexableSeoAreas,
  getParentCounty,
  getSeoInstallers,
  installerIsBasedIn,
} from "@/lib/installers";
import { siteUrl } from "@/lib/site";
import type { Area, Installer } from "@/lib/types";

export const dynamicParams = false;

export async function generateStaticParams() {
  const areas = getIndexableSeoAreas();
  if (areas.length === 0) return [{ slug: "directory" }];
  return areas.map((area) => ({ slug: area.slug }));
}

function seoTitle(name: string): string {
  return `Verified MCS Air Source Heat Pump Installers in ${name} | £7,500 BUS Grant`;
}

function seoDescription(name: string, count: number): string {
  const listed = count === 1 ? "1 verified MCS installer" : `${count} verified MCS installers`;
  return `${listed} in ${name}. Compare firms based in ${name} with those who cover the area, including who can claim the £7,500 BUS grant.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = indexableArea(slug);
  if (!area) return { title: "MCS heat pump installers" };
  const title = seoTitle(area.name);
  return {
    title: { absolute: title },
    description: seoDescription(area.name, area.count),
    alternates: { canonical: `/installers/${area.slug}` },
    openGraph: {
      title,
      description: seoDescription(area.name, area.count),
      url: `/installers/${area.slug}`,
    },
  };
}

export default function InstallersRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InstallersPage params={params} />
    </Suspense>
  );
}

function indexableArea(slug: string): Area | undefined {
  return getIndexableSeoAreas().find((area) => area.slug === slug);
}

async function InstallersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const areas = getIndexableSeoAreas();
  if (areas.length === 0 && slug === "directory") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-serif text-4xl text-ink">No locations are listed yet.</h1>
      </div>
    );
  }

  const area = indexableArea(slug);
  if (!area) notFound();

  const installers = getSeoInstallers(area);
  const featured = installers.filter((installer) => installer.featured);
  const based = installers.filter(
    (installer) => !installer.featured && installerIsBasedIn(installer, area),
  );
  const covering = installers.filter(
    (installer) => !installer.featured && !installerIsBasedIn(installer, area),
  );
  const county = area.kind === "town" ? getParentCounty(area) : undefined;
  const countyPage = county ? indexableArea(county.slug) : undefined;
  const title = seoTitle(area.name);
  const description = seoDescription(area.name, installers.length);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${siteUrl}/installers/${area.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: installers.length,
      itemListElement: installers.map((installer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/installer/${installer.slug}`,
        name: installer.name,
      })),
    },
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-moss-deep hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {countyPage ? (
            <>
              <li>
                <Link
                  href={`/installers/${countyPage.slug}`}
                  className="font-semibold text-moss-deep hover:underline"
                >
                  {countyPage.name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li className="text-ink">{area.name}</li>
        </ol>
      </nav>

      <h1 className="mt-6 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
        Verified MCS Air Source Heat Pump Installers in {area.name}
      </h1>
      <LocationStats installers={installers} location={area.name} />
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">{description}</p>
      <p className="mt-3 text-sm font-semibold text-ink">
        Featured installers stay pinned first, then firms based in {area.name}, then firms that cover the area.
      </p>
      {county && !countyPage ? (
        <p className="mt-3">
          <Link href={`/county/${county.slug}`} className="text-sm font-semibold text-moss-deep hover:underline">
            View the {county.name} county guide →
          </Link>
        </p>
      ) : null}
      <Link
        href="/grant-checker"
        className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-moss-soft px-4 py-3 text-sm font-semibold text-moss-deep hover:border-moss"
      >
        Check £7,500 Grant Eligibility →
      </Link>
      <div className="mt-4">
        <LocationQuote town={area.name} />
      </div>

      <InstallerGroup title="Featured installers" installers={featured} />
      <InstallerGroup title={`Based in ${area.name}`} installers={based} />
      <InstallerGroup title={`Covering ${area.name}`} installers={covering} />

      <div className="mt-10">
        <HomeownerGuide place={area.name} />
      </div>
    </div>
  );
}

function LocationStats({ installers, location }: { installers: Installer[]; location: string }) {
  const mcs = installers.filter((installer) => installer.mcsCertified).length;
  const bus = installers.filter(
    (installer) => installer.busGrantRegistered || installer.offersBusGrant,
  ).length;

  return (
    <dl className="mt-6 grid gap-3 sm:grid-cols-3">
      <Stat value={String(mcs)} label={`Verified MCS installers covering ${location}`} />
      <Stat
        value={String(bus)}
        label="Ofgem BUS registered (upfront £7,500 grant deduction)"
      />
      <Stat value="2–4 days" label="Typical installation time after the heat loss survey" />
    </dl>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper-2 px-4 py-4">
      <dt className="text-sm leading-5 text-ink-soft">{label}</dt>
      <dd className="mt-2 font-serif text-3xl text-moss-deep">{value}</dd>
    </div>
  );
}

function InstallerGroup({ title, installers }: { title: string; installers: Installer[] }) {
  if (installers.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="font-serif text-2xl text-ink">{title}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {installers.map((installer) => (
          <InstallerCard key={installer.slug} installer={installer} />
        ))}
      </div>
    </section>
  );
}
