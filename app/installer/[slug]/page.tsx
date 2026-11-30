import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badges } from "@/components/Badges";
import { InstallerBadge } from "@/components/InstallerBadge";
import { InstallerCard } from "@/components/InstallerCard";
import { ListingActions } from "@/components/ListingActions";
import { PageSkeleton } from "@/components/PageSkeleton";
import { installerWebsite, phoneE164, slugify, websiteLabel } from "@/lib/format";
import { getDirectory, getInstaller, getRelatedInstallers } from "@/lib/installers";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { installers } = getDirectory();
  if (installers.length === 0) return [{ slug: "directory" }];
  return installers.map((installer) => ({ slug: installer.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const installer = getInstaller(slug);
  if (!installer) notFound();
  const place = installer.town || installer.regionLabel || "the UK";
  return {
    title: installer.name,
    description: installer.summary
      ? installer.summary.slice(0, 155)
      : `${installer.name} is an air source heat pump installer in ${place}.`,
  };
}

export default function InstallerRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InstallerPage params={params} />
    </Suspense>
  );
}

async function InstallerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const installer = getInstaller(slug);
  if (!installer) notFound();
  const related = getRelatedInstallers(installer);
  const place = installer.town || "Area not listed";
  const crumb = installer.townNames[0]
    ? { href: `/location/${slugify(installer.townNames[0])}`, label: installer.townNames[0] }
    : installer.regions[0]
      ? { href: `/location/${slugify(installer.regions[0])}`, label: installer.regions[0] }
      : null;
  const websiteUrl = installerWebsite(installer);
  const schema = {
    "@context": "https://schema.org",
    "@type": "HVACBusiness",
    name: installer.name,
    description: installer.summary || undefined,
    telephone: installer.phone ? phoneE164(installer.phone) : undefined,
    email: installer.email || undefined,
    url: installer.isFeatured ? websiteUrl || undefined : undefined,
    identifier: installer.mcsCertificateNumber || undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: installer.townNames[0] || undefined,
      addressRegion: installer.regionLabel || undefined,
      postalCode: installer.postcode || undefined,
      addressCountry: "GB",
    },
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-moss-deep hover:underline">
              Home
            </Link>
          </li>
          {crumb ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={crumb.href} className="font-semibold text-moss-deep hover:underline">
                  {crumb.label}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="text-ink">{installer.name}</li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
        <div>
          <h1 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">{installer.name}</h1>
          <p className="mt-3 text-lg text-ink-soft">
            {place}
            {installer.regionLabel ? ` · ${installer.regionLabel}` : ""}
            {installer.postcode ? ` · ${installer.postcode}` : ""}
          </p>
          <div className="mt-4">
            <Badges installer={installer} />
          </div>
          {installer.summary ? (
            <p className="mt-6 text-base leading-8 text-ink">{installer.summary}</p>
          ) : null}
          {installer.serviceAreas.length > 0 ? (
            <div className="mt-6">
              <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">
                Also listed for
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {installer.serviceAreas.map((area) => (
                  <li key={area.slug}>
                    <Link
                      href={`/location/${area.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line hover:ring-moss"
                    >
                      {area.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-paper-2 p-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl text-ink">Contact</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {installer.phoneHref ? (
              <div>
                <dt className="font-semibold text-ink-soft">Phone</dt>
                <dd>
                  <a href={installer.phoneHref} className="text-lg font-semibold text-moss-deep hover:underline">
                    {installer.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            {installer.email ? (
              <div>
                <dt className="font-semibold text-ink-soft">Email</dt>
                <dd>
                  <a href={`mailto:${installer.email}`} className="font-semibold break-all text-moss-deep hover:underline">
                    {installer.email}
                  </a>
                </dd>
              </div>
            ) : null}
            {installer.isFeatured && websiteUrl ? (
              <div>
                <dt className="font-semibold text-ink-soft">Website</dt>
                <dd>
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-moss-deep hover:underline"
                  >
                    {websiteLabel(websiteUrl)}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="font-semibold text-ink-soft">Postcode</dt>
              <dd className="font-semibold text-ink">{installer.postcode || "Not listed"}</dd>
            </div>
            {installer.mcsCertificateNumber ? (
              <div>
                <dt className="font-semibold text-ink-soft">MCS certificate</dt>
                <dd className="font-semibold text-ink">{installer.mcsCertificateNumber}</dd>
              </div>
            ) : null}
          </dl>
          <div className="mt-5">
            <ListingActions installer={installer} />
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-ink">Other installers nearby</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {related.map((candidate) => (
              <InstallerCard key={candidate.slug} installer={candidate} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-12">
        <InstallerBadge />
      </div>

      <section className="mt-8 flex flex-col gap-4 rounded-3xl border border-line bg-paper-2 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-ink">Own this business?</h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-ink-soft">
            Claim {installer.name} and pin the listing to the top of local search for £39 a month.
          </p>
        </div>
        <Link
          href={`/featured-placement?installer=${installer.slug}`}
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-gold px-5 text-sm font-semibold text-white hover:bg-moss-deep"
        >
          Claim this listing
        </Link>
      </section>
    </div>
  );
}
