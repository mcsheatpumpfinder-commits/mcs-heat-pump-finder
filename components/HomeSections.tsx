import Link from "next/link";
import { AREA_ALIASES, areaHref } from "@/lib/area-paths";
import type { Area, RegionGroup } from "@/lib/types";

const steps = [
  {
    title: "Check Your Home & Grant",
    body: "Use our free tools to see if your property is ready and if you qualify for the £7,500 Boiler Upgrade Scheme grant (£9,000 in Scotland).",
  },
  {
    title: "Browse Verified Local Pros",
    body: "Filter 190+ MCS-certified installers by postcode and see what each company specialises in.",
  },
  {
    title: "Get Up to 3 Direct Quotes",
    body: "Choose up to three local firms. We'll pass your enquiry to the installers you selected.",
  },
];

const tools = [
  {
    title: "£7,500 Grant Checker",
    body: "See whether the Boiler Upgrade Scheme, or Home Energy Scotland funding, fits your home.",
    href: "/grant-checker",
    cta: "Check Eligibility →",
  },
  {
    title: "Heat Pump Cost Calculator",
    body: "Estimate a typical install cost, the grant, and what you might pay to run the system.",
    href: "/calculator",
    cta: "Estimate My Cost →",
  },
  {
    title: "Is My Home Ready?",
    body: "A short check on insulation, heating and property type before you ask for quotes.",
    href: "/grant-checker#heat-pump-ready",
    cta: "Take the 2-Min Check →",
  },
];

export function HowItWorks() {
  return (
    <section className="border-t border-line bg-paper" aria-labelledby="how-it-works-heading">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 id="how-it-works-heading" className="font-serif text-3xl text-ink sm:text-4xl">
          How MCS Heat Pump Finder Works
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-3xl border border-stone-200 bg-white p-5">
              <p className="grid h-9 w-9 place-items-center rounded-full bg-moss-soft font-serif text-lg text-moss-deep">
                {index + 1}
              </p>
              <h3 className="mt-4 font-serif text-2xl text-ink">
                Step {index + 1}: {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function HomeGuides() {
  return (
    <section className="border-t border-line bg-paper" aria-labelledby="not-ready-heading">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <CostGrantFacts />
        <h2 id="not-ready-heading" className="mt-12 font-serif text-3xl text-ink sm:text-4xl">
          Not ready for quotes yet?
        </h2>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Use the free checkers first. They stay on this site, and nothing is passed to a call centre.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {tools.map((tool) => (
            <article key={tool.href} className="flex h-full flex-col rounded-3xl border border-stone-200 bg-white p-5">
              <h3 className="font-serif text-2xl text-ink">{tool.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">{tool.body}</p>
              <Link
                href={tool.href}
                className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-moss-deep hover:underline"
              >
                {tool.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CostGrantFacts() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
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
  );
}

export function AreaIndex({
  groups,
  otherAreas,
  heading = "Browse by region and town",
  intro = "Every area below is generated from the installer listings, including towns a company says it covers.",
  collapsible = false,
  showFacts = true,
}: {
  groups: RegionGroup[];
  otherAreas: Area[];
  heading?: string | null;
  intro?: string | null;
  collapsible?: boolean;
  showFacts?: boolean;
}) {
  const widerAreas = otherAreas.filter((area) => area.kind === "region");
  const coveredTowns = otherAreas.filter((area) => area.kind === "town");

  return (
    <section id="areas" className="scroll-mt-20 border-t border-line bg-paper">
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
        <PriorityAreaLinks />

        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {groups.map((group) =>
            collapsible ? (
              <details key={group.region.slug} className="group rounded-3xl border border-stone-200 bg-white">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 font-serif text-xl leading-tight text-ink sm:text-2xl">{group.region.name}</span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-semibold text-ink-soft">{countLabel(group.region.count)}</span>
                    <Chevron />
                  </span>
                </summary>
                <div className="px-5 pb-5">
                  <p>
                    <Link
                      href={areaHref(group.region.slug)}
                      className="text-sm font-semibold text-moss-deep hover:underline"
                    >
                      View {group.region.name} installers →
                    </Link>
                  </p>
                  {group.towns.length > 0 ? (
                    <TownList towns={group.towns} />
                  ) : (
                    <p className="mt-3 text-sm text-ink-soft">Open the region page to see who covers it.</p>
                  )}
                </div>
              </details>
            ) : (
              <article key={group.region.slug} className="rounded-3xl border border-stone-200 bg-white p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-2xl text-ink">
                    <Link href={areaHref(group.region.slug)} className="hover:text-moss-deep">
                      {group.region.name}
                    </Link>
                  </h3>
                  <p className="text-sm font-semibold text-ink-soft">{countLabel(group.region.count)}</p>
                </div>
                {group.towns.length > 0 ? (
                  <TownList towns={group.towns} />
                ) : (
                  <p className="mt-3 text-sm text-ink-soft">Open the region page to see who covers it.</p>
                )}
              </article>
            ),
          )}
        </div>

        {widerAreas.length > 0 ? (
          collapsible ? (
            <AreaDisclosure title="Wider areas" areas={widerAreas} />
          ) : (
            <div className="mt-10">
              <h3 className="font-serif text-2xl text-ink">Wider areas</h3>
              <AreaChipList areas={widerAreas} />
            </div>
          )
        ) : null}

        {coveredTowns.length > 0 ? (
          collapsible ? (
            <AreaDisclosure title="Towns installers say they cover" areas={coveredTowns} />
          ) : (
            <div className="mt-10">
              <h3 className="font-serif text-2xl text-ink">Towns installers say they cover</h3>
              <AreaChipList areas={coveredTowns} />
            </div>
          )
        ) : null}

        {showFacts ? (
          <div className="mt-12">
            <CostGrantFacts />
          </div>
        ) : null}
      </div>
    </section>
  );
}

const PRIORITY_AREAS = [
  { href: "/areas/greater-london", label: "London" },
  { href: "/areas/dorset", label: "Dorset" },
  { href: "/areas/lancashire", label: "Lancashire" },
  { href: "/areas/norfolk", label: "Norfolk" },
  { href: "/areas/manchester", label: "Manchester" },
  { href: "/areas/teesside", label: "Teesside" },
  { href: "/areas/edinburgh", label: "Edinburgh" },
];

function PriorityAreaLinks() {
  return (
    <nav aria-label="Popular areas" className="mt-5">
      <p className="text-sm font-semibold text-ink">Heat pump installers in popular areas</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {PRIORITY_AREAS.map((area) => (
          <li key={area.href}>
            <Link
              href={area.href}
              className="inline-flex min-h-11 items-center rounded-full bg-white px-3 text-sm font-semibold text-moss-deep ring-1 ring-line hover:ring-moss"
            >
              {area.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TownList({ towns }: { towns: Area[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {towns.filter((town) => !(town.slug in AREA_ALIASES)).map((town) => (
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
  );
}

function AreaDisclosure({ title, areas }: { title: string; areas: Area[] }) {
  return (
    <details className="group mt-4 rounded-3xl border border-stone-200 bg-white">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 font-serif text-xl leading-tight text-ink sm:text-2xl">{title}</span>
        <span className="flex shrink-0 items-center gap-3">
          <span className="text-sm font-semibold text-ink-soft">{areas.length}</span>
          <Chevron />
        </span>
      </summary>
      <div className="px-5 pb-5">
        <AreaChipList areas={areas} />
      </div>
    </details>
  );
}

function AreaChipList({ areas }: { areas: Area[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {areas.filter((area) => !(area.slug in AREA_ALIASES)).map((area) => (
        <li key={area.slug}>
          <AreaChip area={area} />
        </li>
      ))}
    </ul>
  );
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-5 w-5 shrink-0 text-moss-deep transition group-open:rotate-180"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
    <article className="rounded-3xl border border-stone-200 bg-white p-5">
      <h3 className="font-serif text-2xl text-moss-deep">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-ink-soft">{body}</p>
    </article>
  );
}
