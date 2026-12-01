import Link from "next/link";
import { areaHref } from "@/lib/area-paths";
import type { Area, RegionGroup } from "@/lib/types";

export function AreaIndex({
  groups,
  otherAreas,
  heading = "Browse by region and town",
  intro = "Every area below is generated from the installer listings, including towns a company says it covers.",
}: {
  groups: RegionGroup[];
  otherAreas: Area[];
  heading?: string | null;
  intro?: string | null;
}) {
  const widerAreas = otherAreas.filter((area) => area.kind === "region");
  const coveredTowns = otherAreas.filter((area) => area.kind === "town");

  return (
    <section id="areas" className="scroll-mt-20 border-t border-line bg-paper-2">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {heading ? (
          <h2 className="font-serif text-3xl text-ink sm:text-4xl">{heading}</h2>
        ) : null}
        {intro ? <p className="mt-3 max-w-2xl text-ink-soft">{intro}</p> : null}
        {heading ? (
          <p className="mt-3">
            <Link href="/areas" className="text-sm font-semibold text-moss-deep hover:underline">
              Browse all areas →
            </Link>
          </p>
        ) : null}

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {groups.map((group) => (
            <article key={group.region.slug} className="rounded-3xl border border-line bg-paper p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-2xl text-ink">
                  <Link href={areaHref(group.region.slug)} className="hover:text-moss-deep">
                    {group.region.name}
                  </Link>
                </h3>
                <p className="text-sm font-semibold text-ink-soft">{countLabel(group.region.count)}</p>
              </div>
              {group.towns.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.towns.map((town) => (
                    <li key={town.slug}>
                      <Link
                        href={areaHref(town.slug)}
                        className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line hover:ring-moss"
                      >
                        {town.name}
                        <span className="ml-2 text-ink-soft">{town.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink-soft">Open the region page to see who covers it.</p>
              )}
            </article>
          ))}
        </div>

        {widerAreas.length > 0 ? (
          <div className="mt-10">
            <h3 className="font-serif text-2xl text-ink">Wider areas</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {widerAreas.map((area) => (
                <li key={area.slug}>
                  <AreaChip area={area} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {coveredTowns.length > 0 ? (
          <div className="mt-10">
            <h3 className="font-serif text-2xl text-ink">Towns installers say they cover</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {coveredTowns.map((area) => (
                <li key={area.slug}>
                  <AreaChip area={area} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Fact
            title="£7,000–£13,000"
            body="A typical house install before the grant. The survey, heat pump size and radiator or cylinder work move the price."
          />
          <Fact
            title="£7,500 BUS grant"
            body="In England and Wales the grant is taken off the quote by an Ofgem-registered installer. It is not a loan."
          />
          <Fact
            title="MCS is required"
            body="The Boiler Upgrade Scheme needs an MCS-certified installation. Ask for the certificate when the system is commissioned."
          />
        </div>
      </div>
    </section>
  );
}

function countLabel(count: number): string {
  return count === 1 ? "1 installer" : `${count} installers`;
}

function AreaChip({ area }: { area: Area }) {
  return (
    <Link
      href={areaHref(area.slug)}
      className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-moss hover:text-moss-deep"
    >
      {area.name}
      <span className="ml-2 text-ink-soft">{area.count}</span>
    </Link>
  );
}

function Fact({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-3xl bg-moss-deep p-5 text-white">
      <h3 className="font-serif text-2xl text-gold-soft">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/80">{body}</p>
    </article>
  );
}
