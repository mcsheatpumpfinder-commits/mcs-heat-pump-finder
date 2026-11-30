import Link from "next/link";

export function FeaturedSpotPrompt({ town }: { town: string }) {
  const place = town.trim() || "your town";

  return (
    <p className="mt-5">
      <Link
        href="/featured-placement"
        className="inline-flex rounded-2xl border border-gold-line bg-gold-soft px-4 py-3 text-sm font-semibold leading-6 text-ink hover:border-gold"
      >
        Are you a local MCS installer? Only 2 Featured spots available in {place} — unlock direct
        phone calls, website link & #1 placement →
      </Link>
    </p>
  );
}
