"use client";

import { useEffect, useState } from "react";
import { InstallerBadge } from "@/components/InstallerBadge";
import { featuredAnnualCheckoutUrl, featuredCheckoutUrl, listingsEmail } from "@/lib/site";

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
  "£39 a month, cancel any time in Stripe",
];

export function FeaturedPlacement({ listings }: { listings: ListingName[] }) {
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("installer")?.trim() ?? "";
    if (!requested) return;
    const match = listings.find((listing) => listing.slug === requested);
    if (!match) return;
    setBusinessName(match.name);
    setSlug(match.slug);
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
        Every MCS installer can stay in the directory for free. Featured placement is £39 a month and
        pins the business to the top of its local results.
      </p>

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
          <p className="mt-3 font-serif text-4xl text-ink">
            £39<span className="text-xl text-ink-soft">/month</span>
          </p>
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
    </div>
  );
}

const faqs = [
  {
    question: "How does billing work?",
    answer:
      "Monthly Featured is £39, charged each month by Stripe. Founding Annual Partner is £349 charged once for the year. That is £119 less than twelve monthly payments, equal to three months free. After Stripe confirms payment, the listing is marked featured.",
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
