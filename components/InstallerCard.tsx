import Link from "next/link";
import { initials, installerWebsite, websiteLabel } from "@/lib/format";
import type { Installer } from "@/lib/types";
import { Badges } from "./Badges";

export function InstallerCard({ installer }: { installer: Installer }) {
  const place = [installer.town || "Area not listed", installer.regionLabel]
    .filter(Boolean)
    .join(" · ");
  const featured = installer.isFeatured;
  const websiteUrl = installerWebsite(installer);

  return (
    <article
      className={
        featured
          ? "flex h-full flex-col rounded-3xl border-2 border-gold-line bg-gradient-to-b from-gold-soft/80 via-paper-2 to-moss-soft/60 p-5 shadow-[0_18px_42px_-28px_rgba(15,107,82,0.55)] ring-1 ring-moss/35"
          : "flex h-full flex-col rounded-3xl border border-line bg-paper-2 p-5 shadow-[0_16px_40px_-32px_rgba(20,36,28,0.7)]"
      }
    >
      {featured ? (
        <p className="mb-4 inline-flex w-fit items-center rounded-full border border-gold-line bg-moss-deep px-3 py-1 text-xs font-bold tracking-wide text-gold-soft uppercase">
          {installer.mcsCertified ? "Featured · Verified MCS" : "Featured Partner"}
        </p>
      ) : null}
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-moss-deep font-serif text-sm text-white"
        >
          {initials(installer.name)}
        </span>
        <div className="min-w-0">
          <h3 className="font-serif text-2xl leading-tight text-ink">
            <Link href={`/installer/${installer.slug}`} className="hover:text-moss-deep">
              {installer.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-ink-soft">{place}</p>
          {installer.postcode ? (
            <p className="mt-1 text-sm font-semibold tracking-wide text-ink">{installer.postcode}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-4">
        <Badges installer={installer} showFeatured={false} />
      </div>
      {installer.summary ? (
        <p className="mt-4 line-clamp-4 text-sm leading-6 text-ink-soft">{installer.summary}</p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2">
        {installer.phoneHref ? (
          <a
            href={installer.phoneHref}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-moss px-4 text-sm font-semibold text-white hover:bg-moss-deep"
          >
            Call {installer.phone}
          </a>
        ) : null}
        {featured && websiteUrl ? (
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 max-w-full items-center justify-center rounded-full border border-gold-line bg-gold px-4 text-sm font-semibold text-white hover:bg-moss-deep"
          >
            {websiteLabel(websiteUrl)}
          </a>
        ) : null}
        <Link
          href={`/installer/${installer.slug}`}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-moss/30 px-4 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
        >
          View profile
        </Link>
      </div>
    </article>
  );
}
