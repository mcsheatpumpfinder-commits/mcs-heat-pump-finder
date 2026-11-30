import type { Installer } from "@/lib/types";

export function Badges({
  installer,
  showFeatured = true,
}: {
  installer: Pick<Installer, "featured" | "isFeatured" | "mcsCertified" | "offersBusGrant" | "busGrantRegistered">;
  showFeatured?: boolean;
}) {
  const featured = installer.isFeatured || installer.featured;
  return (
    <ul className="flex flex-wrap gap-2">
      {showFeatured && featured && installer.mcsCertified ? (
        <li className="rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-xs font-bold tracking-wide text-gold uppercase">
          Featured · Verified MCS
        </li>
      ) : null}
      {showFeatured && featured && !installer.mcsCertified ? (
        <li className="rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-xs font-bold tracking-wide text-gold uppercase">
          Featured
        </li>
      ) : null}
      <li className="rounded-full bg-moss-soft px-2.5 py-1 text-xs font-semibold text-moss-deep">
        {installer.mcsCertified ? "MCS Certified" : "MCS not confirmed"}
      </li>
      <li
        className={
          installer.offersBusGrant
            ? "rounded-full bg-moss-deep px-2.5 py-1 text-xs font-semibold text-white"
            : "rounded-full border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink-soft"
        }
      >
        {installer.offersBusGrant
          ? "Offers £7,500 BUS grant"
          : installer.busGrantRegistered
            ? "BUS grant registered"
            : "BUS grant not listed"}
      </li>
    </ul>
  );
}
