import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InstallerCard } from "@/components/InstallerCard";
import { LocationQuote } from "@/components/LocationQuote";
import { PageSkeleton } from "@/components/PageSkeleton";
import { QuoteButton } from "@/components/QuoteModal";
import {
  countyGrantAnswer,
  countyInsulationAnswer,
  nationForCounty,
  TYPICAL_GROSS_COST,
  TYPICAL_NET_COST,
} from "@/lib/grants";
import { getDirectory, getInstallersForArea } from "@/lib/installers";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { groups } = getDirectory();
  if (groups.length === 0) return [{ slug: "directory" }];
  return groups.map((group) => ({ slug: group.region.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const group = getDirectory().groups.find((item) => item.region.slug === slug);
  if (!group) return { title: "County heat pump installers" };
  const { name, count } = group.region;
  return {
    title: `${name} heat pump installers, grants and towns`,
    description: `${count} MCS air source heat pump installers in ${name}, with every town they cover, the local grant, and a way to request quotes.`,
  };
}

export default function CountyRoute({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CountyPage params={params} />
    </Suspense>
  );
}

async function CountyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const directory = getDirectory();
  const group = directory.groups.find((item) => item.region.slug === slug);
  if (!group) {
    if (slug === "directory" && directory.groups.length === 0) {
      return (
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
          <h1 className="font-serif text-4xl text-ink">No counties are listed yet.</h1>
        </div>
      );
    }
    notFound();
  }

  const { region, towns } = group;
  const installers = getInstallersForArea(region);
  const nation = nationForCounty(region.slug, region.name);
  const mcs = installers.filter((installer) => installer.mcsCertified).length;
  const townNames = towns.map((town) => town.name);
  const grant = countyGrantAnswer(region.name, nation);
  const faqs = [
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
      answer: grant,
    },
    {
      question: `How much does an air source heat pump cost in ${region.name}?`,
      answer: `A typical UK house is quoted at ${TYPICAL_GROSS_COST} before a grant and ${TYPICAL_NET_COST} after the £7,500 Boiler Upgrade Scheme grant in England and Wales. In ${region.name} the survey, radiator changes and a new cylinder decide where a quote sits in that range.`,
    },
    {
      question: `Do I need new loft or cavity insulation before I apply in ${region.name}?`,
      answer: countyInsulationAnswer(nation),
    },
  ];
  const prefill: QuotePrefill = {
    town: region.name,
    nation: nation === "scotland" ? "Scotland" : nation === "wales" ? "Wales" : "England",
    grant:
      nation === "scotland"
        ? "Home Energy Scotland grant up to £7,500 (£9,000 rural)"
        : "£7,500 BUS grant",
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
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
          <li className="text-ink">{region.name}</li>
        </ol>
      </nav>

      <h1 className="mt-6 max-w-4xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
        Heat pump installers, grants and towns in {region.name}
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-ink-soft">
        {installers.length === 1 ? "1 installer lists" : `${installers.length} installers list`}{" "}
        {region.name} as their county or say they work there.
        {townNames.length > 0
          ? ` Jump to ${townNames.slice(0, 4).join(", ")}${townNames.length > 4 ? " and the other towns below" : ""}.`
          : ""}
      </p>
      <div className="mt-5">
        <LocationQuote town={region.name} prefill={prefill} />
      </div>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
        <Link href="/grant-checker" className="text-moss-deep hover:underline">
          Check the grant
        </Link>
        <Link href="/calculator" className="text-moss-deep hover:underline">
          Estimate size and running cost
        </Link>
        <Link href={`/location/${region.slug}`} className="text-moss-deep hover:underline">
          Installer list for {region.name}
        </Link>
      </p>

      {towns.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-serif text-2xl text-ink">Towns in {region.name}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {towns.map((town) => (
              <li key={town.slug}>
                <Link
                  href={`/location/${town.slug}`}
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

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink">Installers covering {region.name}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {installers.map((installer) => (
            <InstallerCard key={installer.slug} installer={installer} />
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl text-ink">Questions about heat pumps in {region.name}</h2>
        <div className="mt-4 space-y-3">
          {faqs.map((faq) => (
            <article key={faq.question} className="rounded-3xl border border-line bg-paper-2 px-5 py-4">
              <h3 className="font-serif text-2xl text-ink">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-3xl bg-moss-deep px-5 py-8 text-white sm:px-8">
        <h2 className="font-serif text-3xl">Get free quotes from MCS installers in {region.name}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
          Send the county and the local grant with your details. We receive the request and can
          reply about MCS installers who cover {region.name}.
        </p>
        <div className="mt-5">
          <QuoteButton
            prefill={prefill}
            installers={toQuoteOptions(installers)}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
          >
            Get 3 Free Local Quotes
          </QuoteButton>
        </div>
      </section>
    </div>
  );
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
