"use client";

import { useEffect, useState } from "react";
import { InstallerBadge } from "@/components/InstallerBadge";
import { slugify } from "@/lib/format";
import { featuredAnnualCheckoutUrl, featuredCheckoutUrl, listingsEmail, mcsDisclaimer } from "@/lib/site";

type ListingName = {
  slug: string;
  name: string;
};

const freePoints = [
  "Listed in town, county and search results",
  "Shown in standard position, below Featured Partners",
  "Phone number, email and website stay hidden",
  "Homeowners request a quote through the directory",
];

const featuredPoints = [
  "Pinned above free listings in town, county and search results",
  "Featured & Verified badge on the card",
  "Direct phone number and website link",
  "Founding rate locked for life while the listing stays active",
];

const rateBadgeClass =
  "inline-flex w-fit rounded-full border border-gold-line bg-white px-3 py-1 text-xs font-bold leading-5 text-gold";

export function FeaturedPlacement({ listings }: { listings: ListingName[] }) {
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [town, setTown] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const installerParam = params.get("installer")?.trim() ?? "";
    const companyParam = params.get("company")?.trim() ?? "";
    const townParam = params.get("town")?.trim() ?? "";
    const requested = companyParam || installerParam;
    const match = requested
      ? listings.find((listing) => {
          const requestedSlug = slugify(requested);
          return (
            listing.slug === installerParam ||
            listing.slug === companyParam ||
            listing.slug === requestedSlug ||
            listing.name.toLowerCase() === requested.toLowerCase() ||
            slugify(listing.name) === requestedSlug
          );
        })
      : undefined;
    const handle = window.setTimeout(() => {
      if (townParam) setTown(townParam);
      if (!requested) return;
      if (!match) {
        setBusinessName(companyParam || requested);
        return;
      }
      setBusinessName(match.name);
      setSlug(match.slug);
    }, 0);
    return () => window.clearTimeout(handle);
  }, [listings]);

  const checkoutUrl = slug
    ? `${featuredCheckoutUrl}?client_reference_id=${encodeURIComponent(slug)}`
    : featuredCheckoutUrl;
  const annualUrl = slug
    ? `${featuredAnnualCheckoutUrl}?client_reference_id=${encodeURIComponent(slug)}`
    : featuredAnnualCheckoutUrl;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <p className="text-sm font-bold tracking-wide text-gold uppercase">For installers</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
        Free listing or Featured placement
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
        Every MCS installer can stay in the directory for free. Featured placement pins the business
        to the top of its local results. The first 20 installers lock in the founding rate.
        {businessName ? ` This page is ready for ${businessName}${town ? ` in ${town}` : ""}.` : ""}
      </p>
      <aside className="mt-6 max-w-3xl rounded-3xl border border-gold-line bg-gold-soft px-5 py-4 text-sm leading-6 text-ink">
        <p>
          <span className="font-semibold">Early Adopter Lock-In:</span> The first 20 UK MCS installers
          lock in our £39/mo (£349/yr) Founding Partner rate permanently for as long as their listing
          stays active. Once those 20 founding spots are filled, new featured listings move to our
          standard £79/mo rate.
        </p>
      </aside>

      <label className="mt-8 block max-w-xl text-sm font-semibold text-ink" htmlFor="featured-business">
        Business name
        <input
          id="featured-business"
          value={businessName}
          onChange={(event) => setBusinessName(event.target.value)}
          placeholder="Shown here when you open this page from your listing"
          className="mt-2 min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-base font-normal text-ink outline-none placeholder:text-ink-soft/70 focus:border-moss focus:ring-2 focus:ring-moss/20"
        />
      </label>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="flex flex-col rounded-3xl border border-line bg-paper-2 p-6">
          <p className="text-sm font-bold tracking-wide text-ink-soft uppercase">Free</p>
          <h2 className="mt-2 font-serif text-3xl text-ink">Standard listing</h2>
          <p className="mt-3 font-serif text-4xl text-ink">
            £0<span className="text-xl text-ink-soft">/month</span>
          </p>
          <ul className="mt-5 space-y-3 text-sm leading-6 text-ink-soft">
            {freePoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>

        <article className="flex flex-col rounded-3xl border-2 border-gold-line bg-gradient-to-b from-gold-soft/80 to-moss-soft/50 p-6 ring-1 ring-moss/30">
          <p className="text-sm font-bold tracking-wide text-gold uppercase">Featured & Verified</p>
          <h2 className="mt-2 font-serif text-3xl text-ink">Featured Partner</h2>
          <div className="mt-4">
            <p className={rateBadgeClass}>Founding Partner Rate — Locked for Life</p>
            <p className="mt-2 font-serif text-4xl text-ink">
              £39<span className="text-xl text-ink-soft">/month</span>
            </p>
            <p className="mt-1 text-sm text-ink-soft line-through decoration-ink-soft/80">
              £79/month standard rate
            </p>
          </div>
          <div className="mt-5">
            <p className={rateBadgeClass}>Founding Annual Partner — Save £119 + Rate Locked for Life</p>
            <p className="mt-2 font-serif text-4xl text-ink">
              £349<span className="text-xl text-ink-soft">/year</span>
            </p>
            <p className="mt-1 text-sm text-ink-soft line-through decoration-ink-soft/80">
              £699/year standard rate
            </p>
          </div>
          <ul className="mt-5 space-y-3 text-sm leading-6 text-ink">
            {featuredPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep"
          >
            {businessName ? `Upgrade ${businessName}` : "Upgrade for £39/month"}
          </a>
          <a
            href={annualUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-12 items-center justify-center rounded-full border border-moss bg-moss-deep px-6 text-sm font-semibold text-white hover:bg-white hover:text-moss-deep"
          >
            Or pay annually — £349, save £119
          </a>
        </article>
      </div>

      <section className="mt-12">
        <h2 className="font-serif text-3xl text-ink">Billing, spots, and cancellation</h2>
        <div className="mt-4 space-y-3">
          {faqs.map((faq) => (
            <article key={faq.question} className="rounded-3xl border border-line bg-paper-2 px-5 py-4">
              <h3 className="font-serif text-2xl text-ink">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-12">
        <InstallerBadge />
      </div>

      <p className="mt-8 max-w-3xl text-sm leading-6 text-ink-soft">{mcsDisclaimer}</p>
    </div>
  );
}

const faqs = [
  {
    question: "How does billing work?",
    answer:
      "The founding rate is £39 a month or £349 a year, locked for as long as the listing stays active. Monthly is charged each month by Stripe. The annual plan is charged once for the year, £119 less than twelve founding monthly payments. After the first 20 founding spots are filled, new featured listings are £79 a month. After Stripe confirms payment, the listing is marked featured.",
  },
  {
    question: "How many featured installers can one town have?",
    answer:
      "Two. Each town has a maximum of 2 Featured spots. When both are filled, another company can email us to wait for the next opening rather than buying a third spot in that town.",
  },
  {
    question: "How do I cancel?",
    answer: `Cancel in Stripe before the next renewal, or email ${listingsEmail} and we will help. Featured placement continues until the end of the month or year you have already paid for, then the listing returns to a standard position. Cancelling does not remove the company from the directory.`,
  },
];
