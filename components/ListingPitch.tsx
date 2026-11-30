import { featuredAnnualCheckoutUrl, featuredCheckoutUrl } from "@/lib/site";
import type { Installer } from "@/lib/types";

const FEATURED_SPOTS_PER_TOWN = 2;

export function ListingPitch({
  installer,
  town,
  featuredInTown,
}: {
  installer: Installer;
  town: string;
  featuredInTown: number;
}) {
  const place = town.trim() || "your town";
  const spotsLeft = Math.max(0, FEATURED_SPOTS_PER_TOWN - featuredInTown);
  const reference = encodeURIComponent(installer.slug);
  const monthlyUrl = `${featuredCheckoutUrl}?client_reference_id=${reference}`;
  const annualUrl = `${featuredAnnualCheckoutUrl}?client_reference_id=${reference}`;
  const placementUrl = `/featured-placement?company=${encodeURIComponent(installer.name)}&town=${encodeURIComponent(place)}`;

  return (
    <section className="mt-12 rounded-3xl border border-line bg-paper-2 px-5 py-6 sm:px-7 sm:py-8">
      <p className="text-sm font-bold tracking-wide text-gold uppercase">For the installer</p>
      <h2 className="mt-2 font-serif text-3xl text-ink">Are you {installer.name}?</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
        Homeowners see the free listing above. Featured placement puts {installer.name} first in {place},
        with a gold badge and a clickable phone number and website.
      </p>
      <p className="mt-4 inline-flex rounded-full border border-gold-line bg-gold-soft px-3 py-1 text-sm font-semibold text-gold">
        {spotsLeft} of {FEATURED_SPOTS_PER_TOWN} Featured spots left in {place}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <article className="rounded-3xl border border-line bg-white p-5">
          <p className="text-xs font-bold tracking-wide text-ink-soft uppercase">Free</p>
          <h3 className="mt-2 font-serif text-2xl text-ink">How your listing looks now</h3>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink-soft">
            <li>Standard position, below Featured Partners</li>
            <li>No gold badge</li>
            <li>Phone number and website stay hidden</li>
            <li>Homeowners can only send a quote request</li>
          </ul>
        </article>
        <article className="rounded-3xl border-2 border-gold-line bg-gradient-to-b from-gold-soft/80 to-moss-soft/40 p-5">
          <p className="text-xs font-bold tracking-wide text-gold uppercase">Featured</p>
          <h3 className="mt-2 font-serif text-2xl text-ink">How your listing looks Featured</h3>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-ink">
            <li>Gold badge</li>
            <li>#1 in {place}</li>
            <li>Clickable phone & website</li>
            <li>Pinned above free listings in this town</li>
          </ul>
        </article>
      </div>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <a
          href={placementUrl}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-5 text-sm font-semibold text-white hover:bg-moss-deep"
        >
          See Featured placement
        </a>
        <a
          href={monthlyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-moss px-5 text-sm font-semibold text-white hover:bg-moss-deep"
        >
          Upgrade for £39/month
        </a>
        <a
          href={annualUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-moss bg-white px-5 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
        >
          £349/year — save £119
        </a>
      </div>
    </section>
  );
}
