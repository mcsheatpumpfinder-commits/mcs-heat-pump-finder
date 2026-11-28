"use client";

import { useMemo, useState } from "react";
import { filterInstallers } from "@/lib/format";
import type { DirectoryStats, Installer } from "@/lib/types";
import { InstallerCard } from "./InstallerCard";

export function DirectoryBrowser({
  installers,
  stats,
}: {
  installers: Installer[];
  stats: DirectoryStats;
}) {
  const [query, setQuery] = useState("");
  const [mcsOnly, setMcsOnly] = useState(false);
  const [busOnly, setBusOnly] = useState(false);
  const results = useMemo(
    () => filterInstallers(installers, query, mcsOnly, busOnly),
    [installers, query, mcsOnly, busOnly],
  );
  const filtersActive = query.trim().length > 0 || mcsOnly || busOnly;

  return (
    <section className="hero-wash">
      <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pt-16">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">
          Town, postcode and company search
        </p>
        <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-[1.05] text-ink sm:text-6xl">
          Find Verified MCS Air Source Heat Pump Installers in the UK
        </h1>
        <div className="mt-5 h-1 w-16 rounded-full bg-copper" />
        <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">
          Search {stats.total} listed installers by town, city, postcode or company.
          {stats.mcs > 0 ? ` ${stats.mcs} are marked MCS certified.` : ""}
          {stats.bus > 0 ? ` ${stats.bus} offer the £7,500 Boiler Upgrade Scheme grant.` : ""}
        </p>

        <form
          className="mt-8 rounded-3xl border border-line bg-paper-2 p-3 shadow-[0_20px_50px_-36px_rgba(20,36,28,0.8)] sm:p-4"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor="directory-search" className="px-2 text-sm font-semibold text-ink">
            Search the directory
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="directory-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Town, city, postcode or company"
              enterKeyHint="search"
              className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
            />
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

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <p aria-live="polite" className="text-sm font-semibold text-ink">
            {results.length === 1 ? "1 installer" : `${results.length} installers`}
            {query.trim() ? ` matching “${query.trim()}”` : ""}
          </p>
          {results.some((installer) => installer.featured) ? (
            <p className="text-sm text-gold">Featured installers stay pinned at the top.</p>
          ) : null}
        </div>

        {results.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-line bg-paper-2 px-5 py-10 text-center">
            <p className="font-serif text-2xl text-ink">No installers match that search.</p>
            <p className="mt-2 text-ink-soft">Try a nearby town, a postcode district, or clear the filters.</p>
            {filtersActive ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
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
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((installer) => (
              <InstallerCard key={installer.slug} installer={installer} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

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
