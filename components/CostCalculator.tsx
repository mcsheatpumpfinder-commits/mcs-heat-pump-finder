"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FUELS,
  HOMES,
  INSULATION,
  TARIFFS,
  estimateRunningCost,
  formatMoney,
  savingSentence,
  type FuelId,
  type HomeId,
  type InsulationId,
  type TariffId,
} from "@/lib/estimate";
import { TYPICAL_GROSS_COST, TYPICAL_NET_COST } from "@/lib/grants";
import { installersForQuotePicker } from "@/lib/nearby";
import { rememberQuoteContext } from "@/lib/quote-session";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import type { SearchPlace, SearchPostcode } from "@/lib/search";
import type { Installer } from "@/lib/types";
import { areaHref, grantCheckerHref } from "@/lib/area-paths";
import { PlaceSearch } from "./PlaceSearch";
import { QuoteButton } from "./QuoteModal";
import { useAreaQuery } from "./useAreaQuery";

export function CostCalculator({
  places,
  postcodes,
  installers = [],
}: {
  places: SearchPlace[];
  postcodes: SearchPostcode[];
  installers?: Installer[];
}) {
  const [homeId, setHomeId] = useState<HomeId>("semi");
  const [fuelId, setFuelId] = useState<FuelId>("gas");
  const [tariffId, setTariffId] = useState<TariffId>("smart");
  const [insulationId, setInsulationId] = useState<InsulationId>("average");
  const [searchedTown, setSearchedTown] = useState<string | undefined>();
  const [searchedPostcode, setSearchedPostcode] = useState<string | undefined>();
  const areaQuery = useAreaQuery();
  const areaPlace = places.find((place) => place.name.toLowerCase() === areaQuery.toLowerCase());

  useEffect(() => {
    if (areaQuery) setSearchedTown((current) => current || areaQuery);
  }, [areaQuery]);
  const result = useMemo(
    () => estimateRunningCost(homeId, fuelId, tariffId, insulationId),
    [fuelId, homeId, insulationId, tariffId],
  );

  const prefill: QuotePrefill = {
    property: result.home.label,
    heating: result.fuel.label,
    heatPumpSize: result.sizeLabel,
    currentFuel: result.fuel.label,
    tariff: `${result.tariff.label}. ${result.tariff.detail}`,
    town: searchedTown || areaQuery || undefined,
    postcode: searchedPostcode,
    grant: "£7,500 BUS grant",
    estimate: `Recommended ${result.sizeLabel} system for a ${result.home.label.toLowerCase()} with ${result.insulation.label.toLowerCase()} insulation. Heat pump about ${formatMoney(result.heatPumpAnnual)} a year, current ${result.fuel.label.toLowerCase()} about ${formatMoney(result.currentAnnual)} a year. Install ${result.grossLabel} gross, ${result.netLabel} after the grant.`,
  };
  const quoteInstallers = toQuoteOptions(
    installersForQuotePicker(installers, { town: searchedTown, postcode: searchedPostcode }),
  );

  const prefillKey = JSON.stringify(prefill);
  useEffect(() => {
    const stored = JSON.parse(prefillKey) as QuotePrefill;
    if (Object.values(stored).some((value) => value?.trim())) rememberQuoteContext(stored);
  }, [prefillKey]);

  return (
    <div className="space-y-6">
      {areaQuery ? (
        <p className="text-sm font-semibold text-moss-deep">
          Estimating heat pump running costs in {areaQuery}.
        </p>
      ) : null}
      <fieldset className="rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
        <legend className="px-1 font-serif text-2xl text-ink">Home size</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {HOMES.map((home) => (
            <SelectCard
              key={home.id}
              selected={homeId === home.id}
              title={home.label}
              body={home.detail}
              onSelect={() => setHomeId(home.id)}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
        <legend className="px-1 font-serif text-2xl text-ink">Current fuel</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {FUELS.map((fuel) => (
            <SelectCard
              key={fuel.id}
              selected={fuelId === fuel.id}
              title={fuel.label}
              body={fuel.assumption}
              onSelect={() => setFuelId(fuel.id)}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
        <legend className="px-1 font-serif text-2xl text-ink">Home insulation</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {INSULATION.map((item) => (
            <SelectCard
              key={item.id}
              selected={insulationId === item.id}
              title={item.label}
              body={item.detail}
              onSelect={() => setInsulationId(item.id)}
            />
          ))}
        </div>
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          Well-insulated homes are sized about 15% smaller, and older draughty homes about 20%
          larger. A full room-by-room MCS heat loss survey confirms the exact radiator and cylinder
          sizing.
        </p>
      </fieldset>

      <fieldset className="rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
        <legend className="px-1 font-serif text-2xl text-ink">Tariff and efficiency</legend>
        <div className="mt-4 grid gap-2">
          {TARIFFS.map((tariff) => (
            <SelectCard
              key={tariff.id}
              selected={tariffId === tariff.id}
              title={tariff.label}
              body={tariff.detail}
              onSelect={() => setTariffId(tariff.id)}
            />
          ))}
        </div>
      </fieldset>

      <article id="calculator-result" className="scroll-mt-28 rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
          <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
            Your estimate
          </p>
          <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
            {sizeArticle(result.sizeLabel, true)} {result.sizeLabel} heat pump
          </h2>
          <p className="mt-3 text-base leading-7 text-ink-soft">{savingSentence(result)}</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <Stat label="Recommended size" value={result.sizeLabel} />
            <Stat label="Gross install" value={result.grossLabel} />
            <Stat label="After £7,500 grant" value={result.netLabel} />
            <Stat label="Heat pump running cost" value={`${formatMoney(result.heatPumpAnnual)} / year`} />
            <Stat
              label={`${result.fuel.label} today`}
              value={`${formatMoney(result.currentAnnual)} / year`}
            />
            <Stat
              label="Annual difference"
              value={
                Math.abs(result.difference) < 40
                  ? "About the same"
                  : `${result.difference > 0 ? "Save" : "Extra"} ${formatMoney(Math.abs(result.difference))}`
              }
            />
          </dl>
          <div className="mt-5">
            <QuoteButton
              prefill={prefill}
              installers={quoteInstallers}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-5 text-center text-sm font-semibold text-white hover:bg-copper-deep"
            >
              Get 3 Free Local Quotes for {sizeArticle(result.sizeLabel, false)} {result.sizeLabel} System →
            </QuoteButton>
            <Link
              href={areaQuery ? grantCheckerHref(areaQuery) : "/grant-checker"}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-moss-deep hover:underline"
            >
              Check £7,500 BUS Grant Eligibility →
            </Link>
          </div>
          <p className="mt-4 text-sm leading-6 text-ink-soft">
            Most houses are quoted at {TYPICAL_GROSS_COST} before the grant and {TYPICAL_NET_COST}{" "}
            after £7,500. A {result.home.label.toLowerCase()} is planned here at {result.grossLabel}{" "}
            gross and {result.netLabel} after the grant. Scotland uses Home Energy Scotland instead
            of the Boiler Upgrade Scheme: up to £7,500, or £9,000 for an eligible rural home, plus
            an optional interest-free loan.
          </p>
          <p className="mt-3 text-sm leading-6 text-ink-soft">
            Running costs use {result.heatDemand.toLocaleString("en-GB")} kWh of heat a year for{" "}
            {result.insulation.label.toLowerCase()} insulation, {result.fuel.assumption}, and{" "}
            {result.tariff.detail}. A full room-by-room MCS heat loss survey confirms the exact
            radiator and cylinder sizing. This is not a quote.
          </p>
          <div className="mt-6 rounded-3xl border border-line bg-paper p-4 sm:p-5">
            <PlaceSearch
              places={places}
              postcodes={postcodes}
              prefill={prefill}
              initialTown={areaQuery}
              onQueryChange={(update) => {
                setSearchedTown(update.town);
                setSearchedPostcode(update.postcode);
              }}
            />
            <div className="mt-4">
              <Link
                href={areaPlace ? areaHref(areaPlace.slug) : "/areas"}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-moss bg-white px-5 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
              >
                Compare verified local installers
              </Link>
            </div>
          </div>
        </article>
    </div>
  );
}

function sizeArticle(sizeLabel: string, capital: boolean): string {
  const size = Number.parseInt(sizeLabel, 10);
  const word = size === 8 || size === 11 || size === 18 ? "an" : "a";
  return capital ? word.charAt(0).toUpperCase() + word.slice(1) : word;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-4 ring-1 ring-line">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="mt-1 font-serif text-2xl text-ink">{value}</dd>
    </div>
  );
}

function SelectCard({
  selected,
  title,
  body,
  onSelect,
}: {
  selected: boolean;
  title: string;
  body: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={
        selected
          ? "rounded-2xl border border-moss bg-moss-soft px-4 py-3 text-left"
          : "rounded-2xl border border-line bg-white px-4 py-3 text-left hover:border-moss"
      }
    >
      <span className="block font-semibold text-ink">{title}</span>
      <span className="mt-1 block text-sm leading-6 text-ink-soft">{body}</span>
    </button>
  );
}
