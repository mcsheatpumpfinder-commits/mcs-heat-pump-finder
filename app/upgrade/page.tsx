import type { Metadata } from "next";
import { InstallerBadge } from "@/components/InstallerBadge";
import { UpgradeNowButton } from "@/components/UpgradeNowButton";
import { featuredAnnualCheckoutUrl, listingsEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Featured & Verified Installer Placement",
  description:
    "Featured placement is £39 a month, or £349 a year for Founding Annual Partners. Listings are pinned to the top of town and region pages, with a maximum of two featured spots per town.",
};

const benefits = [
  {
    title: "Pinned to the top",
    body: "Your listing stays at the very top of the town, city, and region pages where you appear.",
  },
  {
    title: "Gold Verified & Featured badge",
    body: "A gold Verified & Featured badge marks the listing so homeowners can see it immediately.",
  },
  {
    title: "Priority quote routing",
    body: "Homeowner £7,500 BUS grant quote requests in your area are routed to you first.",
  },
  {
    title: "Clickable contact buttons",
    body: "Your website and phone number are shown as direct buttons homeowners can use straight away.",
  },
];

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

export default function UpgradePage() {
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
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        <p className="text-sm font-bold tracking-wide text-gold uppercase">For installers</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
          Featured &amp; Verified Installer Placement
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
          Upgrade a listing so it stays ahead of standard results in the towns and regions you cover.
          Pay monthly, or take the founding annual price and save £119.
        </p>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="rounded-3xl border border-gold-line bg-paper-2 px-5 py-4">
              <p className="font-semibold text-ink">{benefit.title}</p>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{benefit.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="flex flex-col rounded-3xl border border-gold-line bg-paper-2 p-6">
            <p className="text-sm font-bold tracking-wide text-gold uppercase">Monthly</p>
            <h2 className="mt-2 font-serif text-3xl text-ink">Monthly Featured</h2>
            <p className="mt-3 font-serif text-4xl text-ink">£39<span className="text-xl text-ink-soft">/month</span></p>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              Billed every month. Cancel before the next payment and keep the spot until the paid month ends.
            </p>
            <div className="mt-6">
              <UpgradeNowButton className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep" />
            </div>
          </article>

          <article className="flex flex-col rounded-3xl border border-moss bg-moss-deep p-6 text-white">
            <p className="text-sm font-bold tracking-wide text-gold-soft uppercase">Best value</p>
            <h2 className="mt-2 font-serif text-3xl">Founding Annual Partner</h2>
            <p className="mt-3 font-serif text-4xl">
              £349<span className="text-xl text-white/75">/year</span>
            </p>
            <p className="mt-2 text-sm font-semibold text-gold-soft">Save £119 / 3 Months Free</p>
            <p className="mt-3 text-sm leading-6 text-white/80">
              One payment of £349 instead of £468 across the year. The same pinned placement, gold badge, and priority quotes.
            </p>
            <div className="mt-6">
              <a
                href={featuredAnnualCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-white hover:text-moss-deep"
              >
                Pay annually (£349/year)
              </a>
            </div>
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
    </div>
  );
}
