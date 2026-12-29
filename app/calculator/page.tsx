import type { Metadata } from "next";
import Link from "next/link";
import { CostCalculator } from "@/components/CostCalculator";
import { estimateRunningCost, formatMoney } from "@/lib/estimate";
import { TYPICAL_GROSS_COST, TYPICAL_NET_COST } from "@/lib/grants";
import { getDirectory, getSearchCatalog } from "@/lib/installers";

export const metadata: Metadata = {
  title: "Heat Pump Cost Calculator UK",
  description:
    "Estimate the heat pump size, install cost after the £7,500 grant, and yearly running cost against gas, oil, LPG or electric heating on a standard or smart tariff.",
  alternates: { canonical: "/calculator" },
};

export default function CalculatorPage() {
  const { places, postcodes } = getSearchCatalog();
  const { installers } = getDirectory();
  const example = estimateRunningCost("semi", "gas", "svt");
  const exampleSmart = estimateRunningCost("semi", "gas", "smart");

  return (
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">
          Size, grant and yearly cost
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
          Heat pump running cost and sizing estimator
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink-soft">
          It opens on a 3-bed semi, mains gas, a smart heat pump tariff and average insulation, with
          the size, yearly running cost and savings already shown. Change any input and the numbers
          update straight away.
        </p>
        <div className="mt-8">
          <CostCalculator places={places} postcodes={postcodes} installers={installers} />
        </div>

        <section className="mt-12 space-y-4 text-base leading-7 text-ink-soft">
          <h2 className="font-serif text-3xl text-ink">How the figures are worked out</h2>
          <p>
            A typical install is {TYPICAL_GROSS_COST} before help and {TYPICAL_NET_COST} after the
            £7,500 Boiler Upgrade Scheme grant in England and Wales. The estimator uses a narrower
            band for each house size, from about 5–6 kW for a 1–2 bed flat or terrace up to 14–16 kW
            for a large 5-bed home. Larger homes can sit above that typical net band.
          </p>
          <p>
            A 3-bed semi, using about {example.heatDemand.toLocaleString("en-GB")} kWh of heat a
            year, comes out near {formatMoney(example.currentAnnual)} a year on mains gas and{" "}
            {formatMoney(example.heatPumpAnnual)} a year on a standard variable electricity tariff at
            24.5p/kWh with a SCOP of 3.4. The same house on a smart heat pump tariff around 14.5p/kWh
            and a SCOP of 3.6 is about {formatMoney(exampleSmart.heatPumpAnnual)} a year. Oil, LPG
            and direct electric usually show a larger gap.
          </p>
          <p>
            Well-insulated homes are sized about 15% below that baseline, and older draughty homes
            about 20% above it. Fuel prices here are planning assumptions, not a live quote from
            your supplier. Scotland
            uses Home Energy Scotland (up to £7,500, or £9,000 rural, plus an optional interest-free
            loan) rather than the English grant. A heat-loss survey is the figure that matters.
          </p>
          <p>
            <Link href="/grant-checker" className="font-semibold text-moss-deep hover:underline">
              Check grant eligibility
            </Link>
            {" · "}
            <Link href="/areas" className="font-semibold text-moss-deep hover:underline">
              Compare MCS installers by area
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
