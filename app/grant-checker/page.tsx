import type { Metadata } from "next";
import Link from "next/link";
import { GrantChecker } from "@/components/GrantChecker";
import { ReadinessChecker } from "@/components/ReadinessChecker";
import { BUS_NET_COST, TYPICAL_GROSS_COST, TYPICAL_NET_COST } from "@/lib/grants";
import { getDirectory, getSearchCatalog } from "@/lib/installers";

export const metadata: Metadata = {
  title: "Heat Pump Grant Eligibility Checker",
  description:
    "Check whether a home in England, Wales or Scotland can get the £7,500 Boiler Upgrade Scheme grant or a Home Energy Scotland grant and loan, then request quotes from MCS installers.",
  alternates: { canonical: "/grant-checker" },
};

export default function GrantCheckerPage() {
  const { places, postcodes } = getSearchCatalog();
  const { installers } = getDirectory();

  return (
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-sm font-semibold tracking-[0.16em] text-moss uppercase">
          Four questions, instant result
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
          Heat pump grant eligibility checker
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink-soft">
          See whether the £7,500 Boiler Upgrade Scheme, or a Home Energy Scotland grant and loan,
          fits the home. Then open local MCS installers with those answers already on the quote.
        </p>
        <div className="mt-8">
          <ReadinessChecker installers={installers} />
        </div>
        <div className="mt-10">
          <h2 className="font-serif text-3xl text-ink">Grant detail by country</h2>
          <p className="mt-2 text-base leading-7 text-ink-soft">
            If you already know the country, this checker goes through the scheme rules in more detail.
          </p>
          <div className="mt-4">
            <GrantChecker places={places} postcodes={postcodes} installers={installers} />
          </div>
        </div>

        <section className="mt-12 space-y-4 text-base leading-7 text-ink-soft">
          <h2 className="font-serif text-3xl text-ink">What the grant actually pays</h2>
          <p>
            In England and Wales the Boiler Upgrade Scheme is a{" "}
            <strong className="font-semibold text-ink">£7,500 grant</strong> for an air source heat
            pump. An MCS-certified installer deducts it from the invoice before you pay. It is not a
            loan, and you do not send the application to Ofgem yourself. A typical house is quoted at{" "}
            {TYPICAL_GROSS_COST} before the grant and {BUS_NET_COST} afterwards. Across ordinary
            homes the net figure often lands between {TYPICAL_NET_COST}.
          </p>
          <p>
            The cavity wall and loft insulation EPC requirement was removed for Boiler Upgrade Scheme
            applications in England and Wales. You still need an Energy Performance Certificate in
            most cases. The scheme is for replacing fossil-fuel or direct-electric heating in an
            existing home. A home built by a developer to sell does not qualify. A custom self-build
            does qualify when you built it mainly yourself, it has never been occupied, and a
            developer has never owned it. Northern Ireland is currently outside both this scheme and
            Home Energy Scotland.
          </p>
          <p>
            Scotland uses the Home Energy Scotland grant and loan instead: up to £7,500, or £9,000
            for an eligible rural home, plus an optional interest-free loan. Off the gas grid in
            England and Wales, an eligible oil or LPG replacement can be £9,000 rather than £7,500
            until 31 March 2027.
          </p>
          <p>
            <Link href="/calculator" className="font-semibold text-moss-deep hover:underline">
              Estimate heat pump size and running cost
            </Link>
            {" · "}
            <Link href="/areas" className="font-semibold text-moss-deep hover:underline">
              Browse installers by county
            </Link>
            {" · "}
            <a
              href="https://www.gov.uk/apply-boiler-upgrade-scheme"
              className="font-semibold text-moss-deep hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the scheme on GOV.UK
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
