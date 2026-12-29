import Link from "next/link";
import { FooterEmail } from "@/components/FooterEmail";
import { homeownerEmail, listingsEmail, mcsDisclaimer, siteName } from "@/lib/site";

const emailClass =
  "inline-flex min-h-11 items-center underline decoration-white/30 underline-offset-4 hover:decoration-white";

const textLink =
  "inline-flex min-h-11 items-center underline decoration-white/30 underline-offset-4 hover:decoration-white";

export function Footer() {
  return (
    <footer className="relative z-40 border-t border-white/10 bg-moss-deep text-white">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 pt-10 pb-28 sm:px-6 sm:pb-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:pb-10">
        <div>
          <p className="font-serif text-2xl">{siteName}</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
            Listings are compiled for homeowners comparing air source heat pump installers.
            MCS certification and Boiler Upgrade Scheme status are shown as supplied in the
            directory data. Confirm both with the installer, and on the MCS and GOV.UK
            registers, before you sign a contract.
          </p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">{mcsDisclaimer}</p>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Homeowners</p>
          <ul className="mt-2 space-y-1 text-white/80">
            <li>
              <Link className={textLink} href="/">
                Find installers
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/areas">
                Browse installers by area
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/grant-checker">
                Grant eligibility checker
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/calculator">
                Running cost calculator
              </Link>
            </li>
            <li>
              <Link className={textLink} href="/grant-checker#heat-pump-ready">
                Home readiness check
              </Link>
            </li>
            <li className="flex min-h-11 flex-wrap items-center gap-x-1">
              Homeowners: <FooterEmail email={homeownerEmail} className={emailClass} />
            </li>
          </ul>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Are you an installer?</p>
          <ul className="mt-2 space-y-1 text-white/80">
            <li>
              <Link className={textLink} href="/featured-placement">
                Featured Placement (£39/mo)
              </Link>
            </li>
            <li className="flex min-h-11 flex-wrap items-center gap-x-1">
              Listing claims: <FooterEmail email={listingsEmail} className={emailClass} />
            </li>
          </ul>
        </div>
        <div className="text-sm leading-6">
          <p className="font-semibold text-white">Check the official registers</p>
          <ul className="mt-2 space-y-1 text-white/80">
            <li>
              <a
                className={textLink}
                href="https://mcscertified.com/find-an-installer/"
                target="_blank"
                rel="noopener noreferrer"
              >
                MCS certified installer search
              </a>
            </li>
            <li>
              <a
                className={textLink}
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
