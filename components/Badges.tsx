import type { Installer } from "@/lib/types";

export function Badges({
  installer,
}: {
  installer: Pick<Installer, "featured" | "mcsCertified" | "offersBusGrant" | "busGrantRegistered">;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {installer.featured && installer.mcsCertified ? (
        <li className="rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-xs font-bold tracking-wide text-gold uppercase">
          Featured & Verified
        </li>
      ) : null}
      {installer.featured && !installer.mcsCertified ? (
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
