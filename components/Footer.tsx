import Link from "next/link";
import { FooterEmail } from "@/components/FooterEmail";
import { homeownerEmail, listingsEmail, siteName } from "@/lib/site";

const emailClass =
  "underline decoration-white/30 underline-offset-4 hover:decoration-white";

export function Footer() {
  return (
    <footer className="relative z-40 border-t border-white/10 bg-moss-deep text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-10 pb-24 sm:px-6 sm:pb-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-serif text-2xl">{siteName}</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
            Listings are compiled for homeowners comparing air source heat pump installers.
            MCS certification and Boiler Upgrade Scheme status are shown as supplied in the
            directory data. Confirm both with the installer, and on the MCS and GOV.UK
            registers, before you sign a contract.
          </p>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Homeowners</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              <Link
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="/areas"
              >
                Browse installers by area
              </Link>
            </li>
            <li>
              <Link
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="/grant-checker"
              >
                Grant eligibility checker
              </Link>
            </li>
            <li>
              <Link
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="/calculator"
              >
                Running cost calculator
              </Link>
            </li>
          </ul>
          <p className="mt-6 font-semibold text-white">Contact</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              Homeowners:{" "}
              <FooterEmail email={homeownerEmail} className={emailClass} />
            </li>
            <li>
              Listing claims:{" "}
              <FooterEmail email={listingsEmail} className={emailClass} />
            </li>
            <li>
              <Link
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="/featured-placement"
              >
                Featured placement (£39/month)
              </Link>
            </li>
          </ul>
          <p className="mt-6 font-semibold text-white">Check the official registers</p>
          <ul className="mt-3 space-y-2 text-white/80">
            <li>
              <a
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="https://mcscertified.com/find-an-installer/"
                target="_blank"
                rel="noopener noreferrer"
              >
                MCS certified installer search
              </a>
            </li>
            <li>
              <a
                className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                href="https://www.gov.uk/apply-boiler-upgrade-scheme"
                target="_blank"
                rel="noopener noreferrer"
              >
                Boiler Upgrade Scheme on GOV.UK
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
