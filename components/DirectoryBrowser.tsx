"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { resolveInstallerQuery } from "@/lib/nearby";
import type { QuotePrefill } from "@/lib/quotes";
import { toQuoteOptions } from "@/lib/quotes";
import type { DirectoryStats, Installer } from "@/lib/types";
import { CountySelect, type CountyOption } from "./AreaInstallerBrowser";
import { PagedInstallerGrid } from "./PagedInstallerGrid";
import { QuoteButton } from "./QuoteModal";
import { useLocatedPostcode } from "./useLocatedPostcode";

export function DirectoryBrowser({
  installers,
  stats,
  counties,
}: {
  installers: Installer[];
  stats: DirectoryStats;
  counties: CountyOption[];
}) {
  const [query, setQuery] = useState("");
  const [county, setCounty] = useState("");
  const [mcsOnly, setMcsOnly] = useState(false);
  const [busOnly, setBusOnly] = useState(false);
  const located = useLocatedPostcode(query);
  const resolved = useMemo(
    () =>
      resolveInstallerQuery({
        universe: installers,
        query,
        countySlug: county,
        mcsOnly,
        busOnly,
        located: located.place,
        lookupStatus: located.status,
      }),
    [busOnly, county, installers, located.place, located.status, mcsOnly, query],
  );
  const filtersActive = query.trim().length > 0 || county.length > 0 || mcsOnly || busOnly;
  const quoteInstallers = useMemo(() => toQuoteOptions(resolved.installers), [resolved.installers]);
  const quotePrefill = useMemo<QuotePrefill>(() => {
    if (resolved.postcode) return { postcode: resolved.postcode, town: resolved.town };
    return quotePrefillFromQuery(query);
  }, [query, resolved.postcode, resolved.town]);
  const countyName = counties.find((item) => item.slug === county)?.name;

  return (
    <section className="hero-wash">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-28 sm:px-6 sm:pt-16 sm:pb-8">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">
          Town, postcode and company search
        </p>
        <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-[1.05] text-ink sm:text-6xl">
          Find Verified MCS Heat Pump Installers in the UK
        </h1>
        <div className="mt-5 h-1 w-16 rounded-full bg-copper" />
        <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">
          Search {stats.total} listed installers by town, city, postcode or company.
          {stats.mcs > 0 ? ` ${stats.mcs} are marked MCS certified.` : ""}
          {stats.bus > 0 ? ` ${stats.bus} offer the £7,500 Boiler Upgrade Scheme grant.` : ""}
        </p>
        <Link
          href="/grant-checker#heat-pump-ready"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-copper px-5 text-base font-semibold text-white hover:bg-copper-deep"
        >
          Is my home heat pump ready?
        </Link>

        <form
          className="mt-8 rounded-3xl border border-line bg-paper-2 p-3 shadow-[0_20px_50px_-36px_rgba(20,36,28,0.8)] sm:p-4"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor="directory-search" className="px-2 text-sm font-semibold text-ink">
            Search the directory
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_16rem]">
            <input
              id="directory-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Town, city, postcode or company"
              enterKeyHint="search"
              className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
            />
            <CountySelect counties={counties} value={county} onChange={setCounty} id="directory-county" />
          </div>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <QuoteButton
              prefill={quotePrefill}
              installers={quoteInstallers}
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-copper px-5 text-base font-semibold text-white hover:bg-copper-deep"
            >
              Get 3 Free Local Quotes
            </QuoteButton>
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-moss px-5 text-base font-semibold text-white hover:bg-moss-deep"
            >
              Search
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-2 px-1 sm:flex-row">
            <FilterToggle
              pressed={mcsOnly}
              onClick={() => setMcsOnly((value) => !value)}
              label="MCS Certified"
            />
            <FilterToggle
              pressed={busOnly}
              onClick={() => setBusOnly((value) => !value)}
              label="Offers £7,500 BUS Grant"
            />
          </div>
        </form>

        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {trustPoints.map((point) => (
            <li
              key={point.title}
              className="flex gap-3 rounded-2xl border border-line bg-paper-2/80 px-4 py-3"
            >
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-moss-soft text-moss-deep">
                {point.icon}
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink">{point.title}</span>
                <span className="mt-1 block text-sm leading-5 text-ink-soft">{point.body}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <p aria-live="polite" className="text-sm font-semibold text-ink">
            {resolved.note ||
              (resolved.installers.length === 1
                ? "1 installer"
                : `${resolved.installers.length} installers`)}
            {!resolved.note && query.trim() ? ` matching “${query.trim()}”` : ""}
            {countyName && !resolved.widened ? ` in ${countyName}` : ""}
          </p>
          {resolved.installers.some((installer) => installer.featured) ? (
            <p className="text-sm text-gold">Featured installers stay pinned at the top.</p>
          ) : null}
        </div>
        {resolved.widened ? (
          <p className="mt-2 text-sm text-ink-soft">
            That county or filter had no match for this postcode, so the nearest installers are shown instead.
          </p>
        ) : null}

        {resolved.installers.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-line bg-paper-2 px-5 py-10 text-center">
            <p className="font-serif text-2xl text-ink">No installers match that search.</p>
            <p className="mt-2 text-ink-soft">Try a nearby town, a postcode district, or clear the filters.</p>
            {filtersActive ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCounty("");
                  setMcsOnly(false);
                  setBusOnly(false);
                }}
                className="mt-5 inline-flex min-h-11 items-center rounded-full bg-moss px-4 text-sm font-semibold text-white"
              >
                Clear search and filters
              </button>
            ) : null}
          </div>
        ) : (
          <PagedInstallerGrid installers={resolved.installers} quoteInstallers={quoteInstallers} />
        )}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-3 shadow-[0_-12px_30px_-24px_rgba(20,36,28,0.8)] backdrop-blur sm:hidden">
        <QuoteButton
          prefill={quotePrefill}
          installers={quoteInstallers}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-4 text-base font-semibold text-white hover:bg-copper-deep"
        >
          Get 3 Free Local Quotes
        </QuoteButton>
      </div>
    </section>
  );
}

function quotePrefillFromQuery(query: string): QuotePrefill {
  const trimmed = query.trim();
  if (!trimmed) return {};
  if (/\d/.test(trimmed)) return { postcode: trimmed.toUpperCase() };
  return { town: trimmed };
}

const trustPoints = [
  {
    title: "Verified MCS & Ofgem Data",
    body: "Checked against official UK certification registers.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M12 3.5 5.5 6v5.2c0 4.1 2.7 7.3 6.5 8.8 3.8-1.5 6.5-4.7 6.5-8.8V6L12 3.5Z" />
        <path d="m8.8 12 2.1 2.1 4.3-4.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Zero Call-Centre Spam",
    body: "Your details are never sold to 15 random cold callers—you pick who to contact.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M8.5 5.5h2.2l1 2.4-1.5 1a11 11 0 0 0 4.9 4.9l1-1.5 2.4 1v2.2c0 .7-.6 1.3-1.3 1.3A13.2 13.2 0 0 1 7.2 6.8c0-.7.6-1.3 1.3-1.3Z" strokeLinejoin="round" />
        <path d="m5 5 14 14" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "£7,500 Grant Ready",
    body: "Filter installers who deduct the BUS grant straight off your quote.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <path d="M4 10h16M8 14.5h4" strokeLinecap="round" />
      </svg>
    ),
  },
];

function FilterToggle({
  pressed,
  onClick,
  label,
}: {
  pressed: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-moss-deep px-4 text-sm font-semibold text-white"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-moss"
      }
    >
      <span
        aria-hidden="true"
        className={
          pressed
            ? "h-2.5 w-2.5 rounded-full bg-gold-soft"
            : "h-2.5 w-2.5 rounded-full border border-ink-soft"
        }
      />
      {label}
    </button>
  );
}
