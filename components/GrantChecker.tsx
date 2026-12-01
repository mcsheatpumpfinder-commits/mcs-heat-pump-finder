"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  buildGrantResult,
  type GrantAnswers,
  type HeatingType,
  type NationId,
  type PropertyStatus,
  type PropertyType,
} from "@/lib/grants";
import { installersForQuotePicker } from "@/lib/nearby";
import { rememberQuoteContext } from "@/lib/quote-session";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import type { SearchPlace, SearchPostcode } from "@/lib/search";
import type { Installer } from "@/lib/types";
import { PlaceSearch } from "./PlaceSearch";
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

const PROPERTIES: PropertyType[] = [
  "Detached",
  "Semi-Detached",
  "Terraced",
  "Bungalow",
  "Flat/Self-Build",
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
    title: "New build",
    body: "A developer new build is usually outside the grant. Some self-builds that have never had heating can still be checked.",
  },
];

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

  useEffect(() => {
    if (areaQuery) setSearchedTown((current) => current || areaQuery);
  }, [areaQuery]);

  const answers: GrantAnswers | null =
    nation && property && heating && status ? { nation, property, heating, status } : null;
  const result = answers && step === 4 ? buildGrantResult(answers) : null;
  const prefill: QuotePrefill = result
    ? {
        nation: result.nationLabel,
        property: property ?? undefined,
        heating: heating ?? undefined,
        propertyStatus: status === "existing" ? "Existing home" : "New build",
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
    setStep(0);
    setNation(null);
    setProperty(null);
    setHeating(null);
    setStatus(null);
  }

  return (
    <div>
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
        <StepPanel
          title="Where is the property?"
          onBack={null}
          onContinue={nation ? () => setStep(1) : null}
        >
          <ChoiceList>
            {NATIONS.map((item) => (
              <Choice
                key={item.id}
                selected={nation === item.id}
                title={item.title}
                body={item.body}
                onSelect={() => setNation(item.id)}
              />
            ))}
          </ChoiceList>
        </StepPanel>
      ) : null}

      {step === 1 ? (
        <StepPanel
          title="What type of property is it?"
          onBack={() => setStep(0)}
          onContinue={property ? () => setStep(2) : null}
        >
          <ChoiceList>
            {PROPERTIES.map((item) => (
              <Choice
                key={item}
                selected={property === item}
                title={item}
                onSelect={() => setProperty(item)}
              />
            ))}
          </ChoiceList>
        </StepPanel>
      ) : null}

      {step === 2 ? (
        <StepPanel
          title="What heats the home today?"
          onBack={() => setStep(1)}
          onContinue={heating ? () => setStep(3) : null}
        >
          <ChoiceList>
            {HEATING.map((item) => (
              <Choice
                key={item.id}
                selected={heating === item.id}
                title={item.id}
                body={item.body}
                onSelect={() => setHeating(item.id)}
              />
            ))}
          </ChoiceList>
        </StepPanel>
      ) : null}

      {step === 3 ? (
        <StepPanel
          title="Is it an existing home or a new build?"
          onBack={() => setStep(2)}
          onContinue={status ? () => setStep(4) : null}
          continueLabel="See my grant result"
        >
          <ChoiceList>
            {STATUSES.map((item) => (
              <Choice
                key={item.id}
                selected={status === item.id}
                title={item.title}
                body={item.body}
                onSelect={() => setStatus(item.id)}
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
          <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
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
              <QuoteButton
                prefill={prefill}
                installers={quoteInstallers}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep"
              />
            </div>
          </div>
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

function StepPanel({
  title,
  children,
  onBack,
  onContinue,
  continueLabel = "Continue",
}: {
  title: string;
  children: ReactNode;
  onBack: (() => void) | null;
  onContinue: (() => void) | null;
  continueLabel?: string;
}) {
  return (
    <section className="mt-6 rounded-3xl border border-line bg-paper-2 p-5 sm:p-7">
      <h2 className="font-serif text-3xl text-ink">{title}</h2>
      <div className="mt-4">{children}</div>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-12 items-center justify-center rounded-full px-5 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
          >
            Back
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onContinue ?? undefined}
          disabled={!onContinue}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          {continueLabel}
        </button>
      </div>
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
          ? "rounded-2xl border border-moss bg-moss-soft px-4 py-3 text-left"
          : "rounded-2xl border border-line bg-white px-4 py-3 text-left hover:border-moss"
      }
    >
      <span className="block font-semibold text-ink">{title}</span>
      {body ? <span className="mt-1 block text-sm leading-6 text-ink-soft">{body}</span> : null}
    </button>
  );
}
