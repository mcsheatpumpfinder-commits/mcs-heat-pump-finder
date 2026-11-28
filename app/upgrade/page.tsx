import type { Metadata } from "next";
import { UpgradeNowButton } from "@/components/UpgradeNowButton";

export const metadata: Metadata = {
  title: "Featured & Verified Installer Placement",
  description:
    "Featured & Verified Installer Placement is £39 a month. Listings are pinned to the top of town and region pages, with a gold badge and priority quote routing.",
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

export default function UpgradePage() {
  return (
    <div className="hero-wash">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-sm font-bold tracking-wide text-gold uppercase">For installers</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
          Featured &amp; Verified Installer Placement (£39/month)
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft">
          Upgrade a listing so it stays ahead of standard results in the towns and regions you cover.
        </p>
        <ul className="mt-8 space-y-3">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="rounded-3xl border border-gold-line bg-paper-2 px-5 py-4">
              <p className="font-semibold text-ink">{benefit.title}</p>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{benefit.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <UpgradeNowButton className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep sm:w-auto" />
        </div>
      </div>
    </div>
  );
}
