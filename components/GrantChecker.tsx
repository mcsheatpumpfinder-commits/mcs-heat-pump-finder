"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { areaHref } from "@/lib/area-paths";
import { compareInstallers, installerPlaceLine, installerWebsite, slugify } from "@/lib/format";
import {
  buildGrantResult,
  type GrantAnswers,
  type HeatingType,
  type NationId,
  type PropertyStatus,
  type PropertyType,
} from "@/lib/grants";
import { fallbackInstallersForPostcode, installersForQuotePicker } from "@/lib/nearby";
import { looksLikePostcode } from "@/lib/postcode-api";
import { rememberQuoteContext } from "@/lib/quote-session";
import { installerQuotePrefill, toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import { matchPlaces, type SearchPlace, type SearchPostcode } from "@/lib/search";
import type { Installer } from "@/lib/types";
import { QuoteButton } from "./QuoteModal";
import { useAreaQuery } from "./useAreaQuery";

const NATIONS: { id: NationId; title: string; body: string }[] = [
  { id: "england", title: "England", body: "Boiler Upgrade Scheme. £7,500, deducted by the installer." },
  { id: "wales", title: "Wales", body: "The same Boiler Upgrade Scheme as England." },
  {
    id: "scotland",
    title: "Scotland",
    body: "Home Energy Scotland grant and loan, not the English BUS.",
  },
  {
    id: "northern-ireland",
    title: "Northern Ireland",
    body: "Currently outside the Boiler Upgrade Scheme and Home Energy Scotland.",
  },
];

const PROPERTIES: { id: PropertyType; title: string; body?: string }[] = [
  { id: "Detached", title: "Detached" },
  { id: "Semi-Detached", title: "Semi-Detached" },
  { id: "Terraced", title: "Terraced" },
  { id: "Bungalow", title: "Bungalow" },
  {
    id: "Flat/Self-Build",
    title: "Flat",
    body: "A flat can qualify when the heat pump serves that home and the building can take an outdoor unit.",
  },
];

const HEATING: { id: HeatingType; body: string }[] = [
  { id: "Mains Gas Boiler", body: "The usual replacement for a BUS grant in England and Wales." },
  { id: "Oil Boiler", body: "Off-gas homes may qualify for a higher grant until 31 March 2027." },
  { id: "LPG", body: "Treated with oil for the off-gas grant uplift." },
  { id: "Direct Electric", body: "Storage heaters, panel heaters or an electric boiler." },
  { id: "New/Self-Build", body: "No existing heating system to replace." },
];

const STATUSES: { id: PropertyStatus; title: string; body: string }[] = [
  {
    id: "existing",
    title: "Existing home",
    body: "The cavity wall and loft insulation EPC requirement was removed for Boiler Upgrade Scheme applications in England and Wales.",
  },
  {
    id: "new-build",
    title: "Developer new build",
    body: "A home built by a developer to sell does not qualify for the £7,500 Boiler Upgrade Scheme.",
  },
  {
    id: "self-build",
    title: "Self-build (never previously occupied)",
    body: "Built mainly by you, never previously occupied, and never owned by a developer. This can qualify for the £7,500 grant.",
  },
];

const SELF_BUILD_NOTE =
  "Developer-built new homes do not qualify for the £7,500 Boiler Upgrade Scheme. A custom self-build does: a home you built mainly yourself, that has never been occupied, and that a developer has never owned. Choose “Self-build (never previously occupied)” on the status step.";

type Step = 0 | 1 | 2 | 3 | 4;

export function GrantChecker({
  places,
  postcodes,
  installers = [],
}: {
  places: SearchPlace[];
  postcodes: SearchPostcode[];
  installers?: Installer[];
}) {
  const [step, setStep] = useState<Step>(0);
  const [nation, setNation] = useState<NationId | null>(null);
  const [property, setProperty] = useState<PropertyType | null>(null);
  const [heating, setHeating] = useState<HeatingType | null>(null);
  const [status, setStatus] = useState<PropertyStatus | null>(null);
  const [searchedTown, setSearchedTown] = useState<string | undefined>();
  const [searchedPostcode, setSearchedPostcode] = useState<string | undefined>();
  const areaQuery = useAreaQuery();
  const advanceTimer = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const skipScroll = useRef(true);

  useEffect(() => {
    return () => {
      if (advanceTimer.current != null) window.clearTimeout(advanceTimer.current);
    };
  }, []);

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    rootRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [step]);

  function clearAdvance() {
    if (advanceTimer.current != null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }

  function advance(next: Step) {
    clearAdvance();
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null;
      setStep(next);
    }, 150);
  }

  function goBack() {
    clearAdvance();
    setStep((current) => (current > 0 ? ((current - 1) as Step) : current));
  }

  const answers: GrantAnswers | null =
    nation && property && heating && status ? { nation, property, heating, status } : null;
  const result = answers && step === 4 ? buildGrantResult(answers) : null;
  const prefill: QuotePrefill = result
    ? {
        nation: result.nationLabel,
        property: property ?? undefined,
        heating: heating ?? undefined,
        propertyStatus: statusLabel(status),
        grant: result.grantLabel,
        town: searchedTown,
        postcode: searchedPostcode,
      }
    : {};
  const quoteInstallers = toQuoteOptions(
    installersForQuotePicker(installers, { town: searchedTown, postcode: searchedPostcode }),
  );

  const prefillKey = JSON.stringify(prefill);
  useEffect(() => {
    const stored = JSON.parse(prefillKey) as QuotePrefill;
    if (Object.values(stored).some((value) => value?.trim())) rememberQuoteContext(stored);
  }, [prefillKey]);

  function restart() {
    clearAdvance();
    setStep(0);
    setNation(null);
    setProperty(null);
    setHeating(null);
    setStatus(null);
  }

  return (
    <div ref={rootRef} className="scroll-mt-24">
      {areaQuery ? (
        <p className="mb-4 text-sm font-semibold text-moss-deep">Checking a property in {areaQuery}.</p>
      ) : null}
      <ol className="grid grid-cols-4 gap-2" aria-label="Checker progress">
        {["Location", "Property", "Heating", "Status"].map((label, index) => (
          <li key={label}>
            <span
              className={
                index <= Math.min(step, 3)
                  ? "block rounded-full bg-moss-deep px-2 py-2 text-center text-xs font-semibold text-white"
                  : "block rounded-full bg-white px-2 py-2 text-center text-xs font-semibold text-ink-soft ring-1 ring-line"
              }
            >
              {index + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <StepPanel title="Where is the property?" onBack={null}>
          <ChoiceList>
            {NATIONS.map((item) => (
              <Choice
                key={item.id}
                selected={nation === item.id}
                title={item.title}
                body={item.body}
                onSelect={() => {
                  setNation(item.id);
                  advance(1);
                }}
              />
            ))}
          </ChoiceList>
        </StepPanel>
      ) : null}

      {step === 1 ? (
        <StepPanel title="What type of property is it?" onBack={goBack}>
          <ChoiceList>
            {PROPERTIES.map((item) => (
              <Choice
                key={item.id}
                selected={property === item.id}
                title={item.title}
                body={item.body}
                onSelect={() => {
                  setProperty(item.id);
                  advance(2);
                }}
              />
            ))}
          </ChoiceList>
          <p className="mt-3 text-sm leading-6 text-ink-soft">{SELF_BUILD_NOTE}</p>
        </StepPanel>
      ) : null}

      {step === 2 ? (
        <StepPanel title="What heats the home today?" onBack={goBack}>
          <ChoiceList>
            {HEATING.map((item) => (
              <Choice
                key={item.id}
                selected={heating === item.id}
                title={item.id}
                body={item.body}
                onSelect={() => {
                  setHeating(item.id);
                  advance(3);
                }}
              />
            ))}
          </ChoiceList>
        </StepPanel>
      ) : null}

      {step === 3 ? (
        <StepPanel title="Is it an existing home or a new build?" onBack={goBack}>
          <ChoiceList>
            {STATUSES.map((item) => (
              <Choice
                key={item.id}
                selected={status === item.id}
                title={item.title}
                body={item.body}
                onSelect={() => {
                  setStatus(item.id);
                  advance(4);
                }}
              />
            ))}
          </ChoiceList>
        </StepPanel>
      ) : null}

      {result ? (
        <article
          id="grant-result"
          className="scroll-mt-28 mt-6 rounded-3xl border border-line bg-paper-2 p-5 sm:p-7"
        >
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-moss-deep hover:underline"
          >
            ← Back
          </button>
          <p className="mt-3 text-sm font-semibold tracking-[0.14em] text-moss uppercase">
            {result.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl">{result.title}</h2>
          <p className="mt-3 text-base leading-7 text-ink-soft">{result.summary}</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-moss-deep px-4 py-4 text-white">
              <dt className="text-sm text-white/75">Grant</dt>
              <dd className="mt-1 font-serif text-2xl text-gold-soft">{result.grantLabel}</dd>
              <p className="mt-2 text-sm leading-6 text-white/80">{result.grantDetail}</p>
            </div>
            {result.netCost ? (
              <div className="rounded-2xl bg-white px-4 py-4 ring-1 ring-line">
                <dt className="text-sm text-ink-soft">Typical net install after the grant</dt>
                <dd className="mt-1 font-serif text-2xl text-ink">{result.netCost}</dd>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  Planning range for a straightforward house. A survey sets the real price.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-white px-4 py-4 ring-1 ring-line">
                <dt className="text-sm text-ink-soft">Install cost</dt>
                <dd className="mt-1 font-serif text-2xl text-ink">£9,500–£14,000</dd>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  Typical gross quote before any Scottish or local funding is applied.
                </p>
              </div>
            )}
          </dl>
          <ul className="mt-5 space-y-2 text-sm leading-6 text-ink">
            {result.points.map((point) => (
              <li key={point} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
                {point}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-soft">
            This is a guide from the answers you gave, not an Ofgem or Home Energy Scotland decision.{" "}
            <a
              href={result.officialHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-moss-deep underline decoration-moss/30 underline-offset-4"
            >
              {result.officialLabel}
            </a>
          </p>
          {result.tone === "eligible" ? (
            <EligibleInstallerSearch
              installers={installers}
              places={places}
              postcodes={postcodes}
              prefill={prefill}
              initialQuery={areaQuery}
              onPlaceChange={(update) => {
                setSearchedTown(update.town);
                setSearchedPostcode(update.postcode);
              }}
            />
          ) : (
            <div className="mt-6">
              <QuoteButton
                prefill={prefill}
                installers={quoteInstallers}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
              >
                Get 3 Free Local Quotes
              </QuoteButton>
            </div>
          )}
          <button
            type="button"
            onClick={restart}
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-moss-deep underline decoration-moss/30 underline-offset-4"
          >
            Start again
          </button>
        </article>
      ) : null}
    </div>
  );
}

function EligibleInstallerSearch({
  installers,
  places,
  postcodes,
  prefill,
  initialQuery,
  onPlaceChange,
}: {
  installers: Installer[];
  places: SearchPlace[];
  postcodes: SearchPostcode[];
  prefill: QuotePrefill;
  initialQuery: string;
  onPlaceChange: (update: { town?: string; postcode?: string }) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [appliedQuery, setAppliedQuery] = useState(initialQuery);
  if (initialQuery !== appliedQuery) {
    setAppliedQuery(initialQuery);
    if (initialQuery && !query.trim()) setQuery(initialQuery);
  }

  const match = useMemo(
    () => matchLocalInstallers(installers, places, postcodes, query),
    [installers, places, postcodes, query],
  );
  const onPlaceChangeRef = useRef(onPlaceChange);

  useEffect(() => {
    onPlaceChangeRef.current = onPlaceChange;
  }, [onPlaceChange]);

  useEffect(() => {
    onPlaceChangeRef.current({
      town: match.area?.name,
      postcode: looksLikePostcode(query) ? query.trim().toUpperCase() : undefined,
    });
  }, [match.area?.name, query]);

  const quotePrefill: QuotePrefill = {
    ...prefill,
    town: match.area?.name || prefill.town,
    postcode: looksLikePostcode(query) ? query.trim().toUpperCase() : prefill.postcode,
  };
  const quoteInstallers = toQuoteOptions(match.installers);

  return (
    <div className="mt-6 rounded-3xl border border-line bg-white p-4 sm:p-5">
      <label htmlFor="grant-place-search" className="text-sm font-semibold text-ink">
        Find verified MCS installers by postcode or town
      </label>
      <input
        id="grant-place-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Postcode prefix or town, such as M1 or Manchester"
        enterKeyHint="search"
        className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-paper px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
      />
      {match.area ? (
        <p className="mt-3 text-sm">
          <Link href={areaHref(match.area.slug)} className="font-semibold text-moss-deep hover:underline">
            View MCS installers in {match.area.name} →
          </Link>
        </p>
      ) : null}
      {query.trim().length < 2 ? (
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          Type a UK postcode prefix or a town to see local verified installers. Featured partners stay
          at the top.
        </p>
      ) : match.shown.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {match.shown.map((installer) => (
            <InstallerMatch
              key={installer.slug}
              installer={installer}
              prefill={quotePrefill}
              installers={quoteInstallers}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm leading-6 text-ink-soft">
          No verified MCS installer is listed for that place yet. You can still request quotes and
          include the postcode.
        </p>
      )}
      <div className="mt-4">
        <QuoteButton
          prefill={quotePrefill}
          installers={quoteInstallers}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
        >
          Get 3 Free Local Quotes
        </QuoteButton>
      </div>
    </div>
  );
}

function InstallerMatch({
  installer,
  prefill,
  installers,
}: {
  installer: Installer;
  prefill: QuotePrefill;
  installers: ReturnType<typeof toQuoteOptions>;
}) {
  const featured = installer.isFeatured || installer.featured;
  const place = installerPlaceLine(installer);
  const website = featured ? installerWebsite(installer) : "";
  const showQuote = !featured || (!installer.phoneHref && !website);
  const quotePrefill: QuotePrefill = {
    ...prefill,
    ...installerQuotePrefill(installer),
    nation: prefill.nation,
    property: prefill.property,
    heating: prefill.heating,
    propertyStatus: prefill.propertyStatus,
    grant: prefill.grant,
    postcode: prefill.postcode || installer.postcode || undefined,
  };

  return (
    <li className="rounded-2xl border border-line bg-paper-2 px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {featured ? (
            <p className="mb-1 text-xs font-bold tracking-wide text-gold uppercase">Featured</p>
          ) : null}
          <Link href={`/installer/${installer.slug}`} className="font-semibold text-ink hover:text-moss-deep">
            {installer.name}
          </Link>
          {place || installer.postcode ? (
            <p className="mt-1 text-sm text-ink-soft">
              {[place, installer.postcode].filter(Boolean).join(" · ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {featured && installer.phoneHref ? (
            <a
              href={installer.phoneHref}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-moss px-4 text-sm font-semibold text-white hover:bg-moss-deep"
            >
              Call {installer.phone}
            </a>
          ) : null}
          {featured && website ? (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-gold-line bg-gold px-4 text-sm font-semibold text-white hover:bg-moss-deep"
            >
              Visit Website
            </a>
          ) : null}
          {showQuote ? (
            <QuoteButton
              prefill={quotePrefill}
              installers={installers}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-copper px-4 text-sm font-semibold text-white hover:bg-copper-deep"
            >
              Get Free Quote
            </QuoteButton>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function matchLocalInstallers(
  installers: Installer[],
  places: SearchPlace[],
  postcodes: SearchPostcode[],
  query: string,
): { shown: Installer[]; installers: Installer[]; area: SearchPlace | null } {
  const trimmed = query.trim();
  if (trimmed.length < 2) return { shown: [], installers: [], area: null };
  const verified = installers.filter((installer) => installer.mcsCertified || installer.verified);
  const hits = matchPlaces(trimmed, places, postcodes);
  const area = hits[0] ?? null;
  let matched: Installer[] = [];
  if (looksLikePostcode(trimmed)) {
    matched = fallbackInstallersForPostcode(verified, trimmed);
  } else if (area) {
    matched = verified.filter((installer) => installerCovers(installer, area.slug)).sort(compareInstallers);
    if (matched.length === 0) matched = installersForQuotePicker(verified, { town: area.name });
  } else {
    matched = installersForQuotePicker(verified, { town: trimmed });
  }
  const unique = dedupeVerified(matched);
  return { shown: unique.slice(0, 6), installers: unique.slice(0, 12), area };
}

function installerCovers(installer: Installer, slug: string): boolean {
  return (
    installer.townNames.some((name) => slugify(name) === slug) ||
    installer.regions.some((region) => slugify(region) === slug) ||
    slugify(installer.town) === slug ||
    installer.serviceAreas.some((area) => area.slug === slug)
  );
}

function dedupeVerified(installers: Installer[]): Installer[] {
  const seen = new Set<string>();
  const unique: Installer[] = [];
  for (const installer of installers) {
    if (seen.has(installer.slug)) continue;
    if (!(installer.mcsCertified || installer.verified)) continue;
    seen.add(installer.slug);
    unique.push(installer);
  }
  return unique;
}

function statusLabel(status: PropertyStatus | null): string | undefined {
  if (status === "existing") return "Existing home";
  if (status === "self-build") return "Self-build (never previously occupied)";
  if (status === "new-build") return "Developer new build";
  return undefined;
}

function StepPanel({
  title,
  children,
  onBack,
}: {
  title: string;
  children: ReactNode;
  onBack: (() => void) | null;
}) {
  return (
    <section className="mt-6 rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-moss-deep hover:underline"
        >
          ← Back
        </button>
      ) : null}
      <h2 className={onBack ? "mt-2 font-serif text-3xl text-ink" : "font-serif text-3xl text-ink"}>{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ChoiceList({ children }: { children: ReactNode }) {
  return <div className="grid gap-2">{children}</div>;
}

function Choice({
  selected,
  title,
  body,
  onSelect,
}: {
  selected: boolean;
  title: string;
  body?: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={
        selected
          ? "rounded-2xl border border-moss bg-moss-soft px-4 py-3 text-left ring-2 ring-moss transition-colors duration-150"
          : "rounded-2xl border border-line bg-white px-4 py-3 text-left transition-colors duration-150 hover:border-moss"
      }
    >
      <span className="block font-semibold text-ink">{title}</span>
      {body ? <span className="mt-1 block text-sm leading-6 text-ink-soft">{body}</span> : null}
    </button>
  );
}
