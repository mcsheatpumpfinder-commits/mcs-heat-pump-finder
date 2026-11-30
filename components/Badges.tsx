import { installerGrantBadge } from "@/lib/grants";
import type { Installer } from "@/lib/types";

export function Badges({
  installer,
  showFeatured = true,
  showMcs = true,
}: {
  installer: Pick<
    Installer,
    | "featured"
    | "isFeatured"
    | "mcsCertified"
    | "offersBusGrant"
    | "busGrantRegistered"
    | "regions"
    | "regionLabel"
    | "postcode"
  >;
  showFeatured?: boolean;
  showMcs?: boolean;
}) {
  const featured = installer.isFeatured || installer.featured;
  const grant = installerGrantBadge(installer);
  const grantIsOffer = grant.startsWith("Offers");
  return (
    <ul className="flex flex-wrap gap-2">
      {showFeatured && featured ? (
        <li className="rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-xs font-bold tracking-wide text-gold uppercase">
          Featured & Verified
        </li>
      ) : null}
      {showMcs ? (
        <li className="rounded-full bg-moss-soft px-2.5 py-1 text-xs font-semibold text-moss-deep">
          {installer.mcsCertified ? "MCS Certified" : "MCS not confirmed"}
        </li>
      ) : null}
      <li
        className={
          grantIsOffer
            ? "rounded-full bg-moss-deep px-2.5 py-1 text-xs font-semibold text-white"
            : "rounded-full bg-moss-soft px-2.5 py-1 text-xs font-semibold text-moss-deep"
        }
      >
        {grant}
      </li>
    </ul>
  );
}
