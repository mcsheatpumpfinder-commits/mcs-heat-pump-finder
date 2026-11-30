"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  installersForPostcode,
  nationForPostcode,
  parseUkPostcode,
  readinessVerdict,
  type CurrentHeating,
  type HomeAge,
  type ReadinessProperty,
} from "@/lib/readiness";
import { rememberQuoteContext } from "@/lib/quote-session";
import { toQuoteOptions, type QuotePrefill } from "@/lib/quotes";
import type { Installer } from "@/lib/types";
import { QuoteButton } from "./QuoteModal";

const HEATING: CurrentHeating[] = [
  "Mains Gas Boiler",
  "Oil or LPG Boiler",
  "Electric Storage Heaters",
  "New Build",
];

const PROPERTIES: ReadinessProperty[] = ["Detached", "Semi-Detached", "Terraced", "Bungalow or Flat"];

const AGES: HomeAge[] = [
  "Built after 2000",
  "1930s–1999 (cavity wall/loft insulated)",
  "Pre-1930s solid wall",
];

type Step = 1 | 2 | 3 | 4 | 5;

export function ReadinessChecker({ installers }: { installers: Installer[] }) {
  const [step, setStep] = useState<Step>(1);
  const [heating, setHeating] = useState<CurrentHeating | null>(null);
  const [property, setProperty] = useState<ReadinessProperty | null>(null);
  const [age, setAge] = useState<HomeAge | null>(null);
  const [postcode, setPostcode] = useState("");
  const [postcodeError, setPostcodeError] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const parsed = parseUkPostcode(postcode);
  const result = useMemo(() => {
    if (step !== 5 || !heating || !property || !age || !parsed) return null;
    const nation = nationForPostcode(parsed);
    const verdict = readinessVerdict(heating, property, age, nation);
    const matches = installersForPostcode(installers, parsed);
    return { nation, verdict, matches, postcode: parsed };
  }, [age, heating, installers, parsed, property, step]);

  function chooseHeating(value: CurrentHeating) {
    setHeating(value);
    setStep(2);
  }

  function chooseProperty(value: ReadinessProperty) {
    setProperty(value);
    setStep(3);
  }

  function chooseAge(value: HomeAge) {
    setAge(value);
    setStep(4);
  }

  function submitPostcode() {
    const next = parseUkPostcode(postcode);
    if (!next) {
      setPostcodeError("Enter a UK postcode, such as TS24 7AA or TS24.");
      return;
    }
    setPostcode(next.display);
    setPostcodeError("");
    const matches = heating && property && age ? installersForPostcode(installers, next) : [];
    setSelected(matches.map((installer) => installer.slug));
    setStep(5);
  }

  function restart() {
    setStep(1);
    setHeating(null);
    setProperty(null);
    setAge(null);
    setPostcode("");
    setPostcodeError("");
    setSelected([]);
  }

  const chosen = result?.matches.filter((installer) => selected.includes(installer.slug)) ?? [];
  const prefill: QuotePrefill | null =
    result && heating && property && age
      ? {
          postcode: result.postcode.display,
          property,
          heating,
          nation:
            result.nation === "scotland"
              ? "Scotland"
              : result.nation === "northern-ireland"
                ? "Northern Ireland"
                : result.nation === "outside"
                  ? "Outside the UK schemes"
                  : "England or Wales",
          homeAge: age,
          grant: result.verdict.grantTitle,
          readiness: result.verdict.title,
          selectedInstallers: chosen.map((installer) => installer.name).join(", "),
          notes: [
            result.verdict.title,
            `Heating: ${heating}`,
            `Property: ${property}`,
            `Home age: ${age}`,
            `Postcode: ${result.postcode.display}`,
            `Grant: ${result.verdict.grantTitle}`,
            chosen.length > 0
              ? `Send this summary to: ${chosen.map((installer) => installer.name).join(", ")}`
              : "No installer was selected.",
          ].join("\n"),
        }
      : null;
  const prefillKey = JSON.stringify(prefill);
  useEffect(() => {
    if (!prefillKey || prefillKey === "null") return;
    rememberQuoteContext(JSON.parse(prefillKey) as QuotePrefill);
  }, [prefillKey]);

  return (
    <section id="heat-pump-ready" className="rounded-3xl border border-line bg-paper-2 p-4 shadow-[0_20px_50px_-36px_rgba(20,36,28,0.8)] sm:p-6">
      <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">
        {step === 5 ? "Your result" : `Step ${step} of 4`}
      </p>
      <h2 className="mt-2 font-serif text-3xl text-ink">Is my home heat pump ready?</h2>

      {step < 5 ? (
        <div className="mt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((current) => (current > 1 ? ((current - 1) as Step) : current))}
              className="mb-4 text-sm font-semibold text-moss-deep hover:underline"
            >
              Back
            </button>
          ) : null}
          {step === 1 ? (
            <ChoiceStep
              title="What heats the home now?"
              options={HEATING}
              onChoose={chooseHeating}
            />
          ) : null}
          {step === 2 ? (
            <ChoiceStep title="What kind of home is it?" options={PROPERTIES} onChoose={chooseProperty} />
          ) : null}
          {step === 3 ? (
            <ChoiceStep title="How old is the home, and how is it insulated?" options={AGES} onChoose={chooseAge} />
          ) : null}
          {step === 4 ? (
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                submitPostcode();
              }}
            >
              <label htmlFor="readiness-postcode" className="block text-sm font-semibold text-ink">
                Postcode
                <input
                  id="readiness-postcode"
                  value={postcode}
                  onChange={(event) => {
                    setPostcode(event.target.value);
                    setPostcodeError("");
                  }}
                  placeholder="TS24 7AA"
                  autoComplete="postal-code"
                  className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base font-normal text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
                />
              </label>
              <p className="text-sm leading-6 text-ink-soft">
                A full postcode or the outward code is enough. Scottish postcodes use Home Energy Scotland. Other UK postcodes use the Boiler Upgrade Scheme.
              </p>
              {postcodeError ? <p className="text-sm font-semibold text-copper">{postcodeError}</p> : null}
              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep"
              >
                See if this home is ready
              </button>
            </form>
          ) : null}
        </div>
      ) : result && prefill ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl bg-moss-soft px-4 py-4">
            <p className="font-serif text-2xl leading-snug text-moss-deep">{result.verdict.title}</p>
            <p className="mt-2 text-sm leading-6 text-ink">{result.verdict.detail}</p>
          </div>
          <div className="rounded-2xl border border-line bg-white px-4 py-4">
            <p className="text-sm font-semibold tracking-wide text-moss uppercase">Grant for {result.postcode.display}</p>
            <p className="mt-2 font-serif text-2xl text-ink">{result.verdict.grantTitle}</p>
            <p className="mt-2 text-sm leading-6 text-ink-soft">{result.verdict.grantDetail}</p>
          </div>

          <div>
            <h3 className="font-serif text-2xl text-ink">MCS installers covering {result.postcode.display}</h3>
            {result.matches.length === 0 ? (
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                None of the listed MCS installers share this postcode area yet. You can still send the home summary and we will look for a match.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {result.matches.map((installer) => {
                  const checked = selected.includes(installer.slug);
                  const place = [installer.town, installer.regionLabel].filter(Boolean).join(" · ");
                  return (
                    <li key={installer.slug} className="rounded-2xl border border-line bg-white px-4 py-3">
                      <label className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-moss"
                          checked={checked}
                          onChange={() =>
                            setSelected((current) => {
                              if (current.includes(installer.slug)) {
                                return current.filter((slug) => slug !== installer.slug);
                              }
                              if (current.length >= 3) return current;
                              return [...current, installer.slug];
                            })
                          }
                        />
                        <span>
                          <Link href={`/installer/${installer.slug}`} className="font-semibold text-ink hover:text-moss-deep">
                            {installer.name}
                          </Link>
                          <span className="mt-1 block text-sm text-ink-soft">
                            {place}
                            {installer.postcode ? ` · ${installer.postcode}` : ""}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <QuoteButton
            prefill={prefill}
            installers={toQuoteOptions(result.matches)}
            disabled={result.matches.length > 0 && chosen.length === 0}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-white hover:bg-copper-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send My Home Summary to Selected Installers
          </QuoteButton>
          <button type="button" onClick={restart} className="text-sm font-semibold text-moss-deep hover:underline">
            Start again
          </button>
        </div>
      ) : null}
    </section>
  );
}

function ChoiceStep<T extends string>({
  title,
  options,
  onChoose,
}: {
  title: string;
  options: T[];
  onChoose: (value: T) => void;
}) {
  return (
    <div>
      <p className="text-lg font-semibold text-ink">{title}</p>
      <div className="mt-3 grid gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChoose(option)}
            className="min-h-12 rounded-2xl border border-line bg-white px-4 text-left text-base font-semibold text-ink hover:border-moss hover:bg-moss-soft"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
