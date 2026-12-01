import Link from "next/link";
import { AreaInstallerBrowser } from "@/components/AreaInstallerBrowser";
import { FeaturedSpotPrompt } from "@/components/FeaturedSpotPrompt";
import { HomeownerGuide } from "@/components/HomeownerGuide";
import { InstallerCard } from "@/components/InstallerCard";
import { LocationQuote } from "@/components/LocationQuote";
import { QuoteButton } from "@/components/QuoteModal";
import {
  areaHref,
  areaIsIndexable,
  areaPageDescription,
  areaPageTitle,
  calculatorHref,
  getNearbyAreas,
  getNearestServingInstallers,
  grantCheckerHref,
} from "@/lib/area-seo";
import {
  countyGrantAnswer,
  countyInsulationAnswer,
  nationForCounty,
  TYPICAL_GROSS_COST,
  TYPICAL_NET_COST,
} from "@/lib/grants";
import { getDirectory, getInstallersForArea, getParentCounty } from "@/lib/installers";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import { siteUrl } from "@/lib/site";
import type { Area, Installer } from "@/lib/types";

export function AreaDirectory({ area }: { area: Area }) {
  const directory = getDirectory();
  const local = getInstallersForArea(area);
  const thin = !areaIsIndexable(area);
  const nearest = thin ? getNearestServingInstallers(area) : [];
  const shown = thin ? nearest : local;
  const parent = getParentCounty(area);
  const group = directory.groups.find((item) => item.region.slug === area.slug);
  const nearby = getNearbyAreas(area);
  const counties = directory.groups.map((item) => ({
    name: item.region.name,
    slug: item.region.slug,
  }));
  const nation = group ? nationForCounty(group.region.slug, group.region.name) : undefined;
  const prefill = quotePrefill(area, nation);
  const description = areaPageDescription(area.name, area.count);
  const title = areaPageTitle(area.name);
  const faqs = group ? countyFaqs(group.region, local, nation) : [];
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${siteUrl}${areaHref(area.slug)}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: shown.length,
      itemListElement: shown.map((installer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/installer/${installer.slug}`,
        name: installer.name,
      })),
    },
  };
  const faqLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-28 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {faqLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      ) : null}
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="font-semibold text-moss-deep hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/areas" className="font-semibold text-moss-deep hover:underline">
              Areas
            </Link>
          </li>
          {parent && parent.slug !== area.slug ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={areaHref(parent.slug)} className="font-semibold text-moss-deep hover:underline">
                  {parent.name}
                </Link>
              </li>
            </>
          ) : null}
          <li aria-hidden="true">/</li>
          <li className="text-ink">{area.name}</li>
        </ol>
      </nav>

      <h1 className="mt-6 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
        MCS Heat Pump Installers in {area.name}
      </h1>
      <FeaturedSpotPrompt town={area.name} />
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">{description}</p>
      <p className="mt-3 text-sm font-semibold text-ink">
        {local.length === 1 ? "1 installer" : `${local.length} installers`} listed for {area.name}
        {local.some((installer) => installer.featured) ? " · Featured listings are pinned first" : ""}
      </p>
      {parent && parent.slug !== area.slug ? (
        <p className="mt-3">
          <Link href={areaHref(parent.slug)} className="text-sm font-semibold text-moss-deep hover:underline">
            View all MCS installers in {parent.name} →
          </Link>
        </p>
      ) : null}
      <div className="mt-5">
        <LocationQuote town={area.name} prefill={prefill} installers={shown} />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href={grantCheckerHref(area.name)}
          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-moss-soft px-4 py-3 text-sm font-semibold text-moss-deep hover:border-moss"
        >
          Check if your {area.name} property qualifies for the £7,500 grant →
        </Link>
        <Link
          href={calculatorHref(area.name)}
          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-moss-deep hover:border-moss"
        >
          Estimate heat pump running costs in {area.name} →
        </Link>
      </div>

      {thin ? (
        <section className="mt-10" aria-labelledby="nearest-installers">
          <h2 id="nearest-installers" className="font-serif text-3xl text-ink">
            Nearest Verified MCS Installers Serving {area.name}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-soft">
            {area.name} has fewer than two installers listed directly. These verified MCS firms cover the
            same county or a neighbouring area, with Featured listings first.
          </p>
          {nearest.length > 0 ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {nearest.map((installer) => (
                <InstallerCard key={installer.slug} installer={installer} quoteInstallers={toQuoteOptions(nearest)} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-ink-soft">
              No verified MCS installer is listed in the surrounding county yet. Send a quote request and we
              will reply about installers who cover the wider area.
            </p>
          )}
          <div className="mt-5">
            <QuoteButton
              prefill={prefill}
              installers={toQuoteOptions(nearest.length > 0 ? nearest : local)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
            >
              Get 3 Free Local Quotes
            </QuoteButton>
          </div>
        </section>
      ) : (
        <AreaInstallerBrowser
          installers={directory.installers}
          scope={local}
          counties={counties}
          placeName={area.name}
        />
      )}

      {group && group.towns.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl text-ink">Towns in {group.region.name}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {group.towns.map((town) => (
              <li key={town.slug}>
                <Link
                  href={areaHref(town.slug)}
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line hover:ring-moss"
                >
                  {town.name}
                  <span className="ml-2 text-ink-soft">{town.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-ink">Questions about heat pumps in {area.name}</h2>
          <div className="mt-4 space-y-3">
            {faqs.map((faq) => (
              <article key={faq.question} className="rounded-3xl border border-line bg-paper-2 px-5 py-4">
                <h3 className="font-serif text-2xl text-ink">{faq.question}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {group ? (
        <section className="mt-10 rounded-3xl bg-moss-deep px-5 py-8 text-white sm:px-8">
          <h2 className="font-serif text-3xl">Get free quotes from MCS installers in {area.name}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
            Send the county and the local grant with your details. We receive the request and can reply
            about MCS installers who cover {area.name}.
          </p>
          <div className="mt-5">
            <QuoteButton
              prefill={prefill}
              installers={toQuoteOptions(shown)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
            >
              Get 3 Free Local Quotes
            </QuoteButton>
          </div>
        </section>
      ) : null}

      <div className="mt-10">
        <HomeownerGuide place={area.name} />
      </div>

      {nearby.length > 0 ? (
        <section className="mt-12" aria-labelledby="nearby-areas">
          <h2 id="nearby-areas" className="font-serif text-3xl text-ink">
            Nearby Areas
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Neighbouring towns and counties in the same region with installers listed.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {nearby.map((place) => (
              <li key={place.slug}>
                <Link
                  href={areaHref(place.slug)}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-moss hover:text-moss-deep"
                >
                  {place.name}
                  <span className="ml-2 text-ink-soft">{place.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function quotePrefill(
  area: Area,
  nation: "england" | "wales" | "scotland" | undefined,
): QuotePrefill {
  if (!nation) return { town: area.name };
  return {
    town: area.name,
    nation: nation === "scotland" ? "Scotland" : nation === "wales" ? "Wales" : "England",
    grant:
      nation === "scotland"
        ? "Home Energy Scotland grant up to £7,500 (£9,000 rural)"
        : "£7,500 BUS grant",
  };
}

function countyFaqs(
  region: Area,
  installers: Installer[],
  nation: "england" | "wales" | "scotland" | undefined,
): { question: string; answer: string }[] {
  const resolvedNation = nation ?? "england";
  const directory = getDirectory();
  const group = directory.groups.find((item) => item.region.slug === region.slug);
  const townNames = group?.towns.map((town) => town.name) ?? [];
  const mcs = installers.filter((installer) => installer.mcsCertified).length;
  return [
    {
      question: `How many heat pump installers cover ${region.name}?`,
      answer: `${region.name} currently has ${installers.length === 1 ? "1 listed installer" : `${installers.length} listed installers`}${mcs > 0 ? `, of which ${mcs} are marked MCS certified` : ""}. Featured listings, when a company has paid for placement, stay at the top.`,
    },
    {
      question: `Which towns in ${region.name} can I search?`,
      answer:
        townNames.length > 0
          ? `Open a town page for ${formatList(townNames)}. Each page lists installers based there and firms that say they cover it.`
          : `Installers list ${region.name} as their county. Open a company to see the towns named on that listing.`,
    },
    {
      question: `What heat pump grant can I get in ${region.name}?`,
      answer: countyGrantAnswer(region.name, resolvedNation),
    },
    {
      question: `How much does an air source heat pump cost in ${region.name}?`,
      answer: `A typical UK house is quoted at ${TYPICAL_GROSS_COST} before a grant and ${TYPICAL_NET_COST} after the £7,500 Boiler Upgrade Scheme grant in England and Wales. In ${region.name} the survey, radiator changes and a new cylinder decide where a quote sits in that range.`,
    },
    {
      question: `Do I need new loft or cavity insulation before I apply in ${region.name}?`,
      answer: countyInsulationAnswer(resolvedNation),
    },
  ];
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
