import { textMentionsPlace } from "./format";
import type { Installer } from "./types";

export type CurrentHeating =
  | "Mains Gas Boiler"
  | "Oil or LPG Boiler"
  | "Electric Storage Heaters"
  | "New Build";

export type ReadinessProperty = "Detached" | "Semi-Detached" | "Terraced" | "Bungalow or Flat";

export type HomeAge =
  | "Built after 2000"
  | "1930s–1999 (cavity wall/loft insulated)"
  | "Pre-1930s solid wall";

export type ReadinessNation = "england-wales" | "scotland" | "northern-ireland" | "outside";

export type ParsedPostcode = {
  area: string;
  district: string;
  display: string;
};

const SCOTTISH_AREAS = new Set([
  "AB",
  "DD",
  "DG",
  "EH",
  "FK",
  "G",
  "HS",
  "IV",
  "KA",
  "KW",
  "KY",
  "ML",
  "PA",
  "PH",
  "TD",
  "ZE",
]);

const OUTSIDE_AREAS = new Set(["GY", "JE", "IM"]);

export function parseUkPostcode(value: string): ParsedPostcode | null {
  const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = compact.match(/^([A-Z]{1,2})(\d{1,2})([A-Z])?(\d[A-Z]{2})?$/);
  if (!match) return null;
  const district = `${match[1]}${match[2]}${match[3] ?? ""}`;
  const inward = match[4] ?? "";
  return {
    area: match[1],
    district,
    display: inward ? `${district} ${inward}` : district,
  };
}

export function nationForPostcode(postcode: ParsedPostcode): ReadinessNation {
  if (SCOTTISH_AREAS.has(postcode.area)) return "scotland";
  if (postcode.area === "BT") return "northern-ireland";
  if (OUTSIDE_AREAS.has(postcode.area)) return "outside";
  return "england-wales";
}

export type ReadinessVerdict = {
  title: string;
  detail: string;
  grantTitle: string;
  grantDetail: string;
};

export function readinessVerdict(
  heating: CurrentHeating,
  property: ReadinessProperty,
  age: HomeAge,
  nation: ReadinessNation,
): ReadinessVerdict {
  const grant = grantCopy(heating, nation);
  if (heating === "New Build") {
    return {
      title: "Check first — a new build is usually outside the grant",
      detail:
        "A heat pump can still heat a new home, but these grants are for replacing heating that is already there. Ask the installer to confirm before you rely on a discount.",
      ...grant,
    };
  }
  if (property === "Bungalow or Flat") {
    return {
      title: "Possible — a bungalow is usually straightforward, a flat needs extra checks",
      detail:
        "A bungalow often suits a standard air source system. A flat may need freeholder consent and a careful look at where the unit and radiators can go.",
      ...grant,
    };
  }
  if (age === "Pre-1930s solid wall") {
    return {
      title: "Promising candidate — the survey will size radiators for solid walls",
      detail:
        "Solid-wall homes can still suit a heat pump. The heat-loss survey usually means larger radiators, and sometimes extra insulation, rather than ruling the home out.",
      ...grant,
    };
  }
  if (age.startsWith("1930s")) {
    return {
      title: "Great candidate — likely suitable with standard radiator upgrades",
      detail:
        "A cavity-wall home with loft insulation is a typical heat pump case. Most of the work is a heat-loss survey and replacing radiators that are too small.",
      ...grant,
    };
  }
  return {
    title: "Excellent candidate — the home is usually ready for a standard system",
    detail:
      "Homes built after 2000 are often well insulated. The installer still surveys the rooms, and any radiator changes are usually small.",
    ...grant,
  };
}

function grantCopy(
  heating: CurrentHeating,
  nation: ReadinessNation,
): Pick<ReadinessVerdict, "grantTitle" | "grantDetail"> {
  if (nation === "scotland") {
    return {
      grantTitle: "Up to £9,000 Home Energy Scotland grant, plus an interest-free loan",
      grantDetail:
        "Scottish postcodes use Home Energy Scotland, not the English Boiler Upgrade Scheme. The grant is £7,500, or £9,000 in an eligible rural or island area, and you can add an optional interest-free loan of up to £7,500. Do not start work until the written funding offer arrives.",
    };
  }
  if (nation === "northern-ireland") {
    return {
      grantTitle: "Northern Ireland is outside these two grants",
      grantDetail:
        "A BT postcode is not covered by the Boiler Upgrade Scheme or Home Energy Scotland. An MCS installer can still survey the home and quote without that grant.",
    };
  }
  if (nation === "outside") {
    return {
      grantTitle: "This postcode is outside the UK grant schemes",
      grantDetail:
        "The Boiler Upgrade Scheme covers England and Wales. Home Energy Scotland covers Scotland. This postcode is in neither.",
    };
  }
  const offGas =
    heating === "Oil or LPG Boiler"
      ? " An eligible off-gas home replacing oil or LPG can be £9,000 instead, on applications from 21 July 2026 to 31 March 2027."
      : "";
  return {
    grantTitle: "£7,500 Boiler Upgrade Scheme grant",
    grantDetail: `England and Wales postcodes can get £7,500 towards an air-to-water heat pump. An MCS installer deducts it from the quote, then applies to Ofgem.${offGas}`,
  };
}

function outwardOf(postcode: string): ParsedPostcode | null {
  return parseUkPostcode(postcode);
}

export function installersForPostcode(installers: Installer[], postcode: ParsedPostcode): Installer[] {
  const certified = installers.filter((installer) => installer.mcsCertified);
  const inArea = certified.filter((installer) => outwardOf(installer.postcode)?.area === postcode.area);
  const inDistrict = inArea.filter(
    (installer) => outwardOf(installer.postcode)?.district === postcode.district,
  );
  const placeNames = [
    ...new Set(inArea.flatMap((installer) => [...installer.townNames, ...installer.regions])),
  ];
  const covering = certified.filter((installer) => {
    if (inArea.some((local) => local.slug === installer.slug)) return false;
    const text = [installer.summary, installer.town, installer.regionLabel, ...installer.regions].join(" ");
    return placeNames.some((place) => textMentionsPlace(text, place));
  });

  const ranked = [...inDistrict, ...inArea.filter((installer) => !inDistrict.includes(installer)), ...covering];
  const unique: Installer[] = [];
  for (const installer of ranked) {
    if (!unique.some((item) => item.slug === installer.slug)) unique.push(installer);
  }
  const tier = (installer: Installer) =>
    inDistrict.some((item) => item.slug === installer.slug)
      ? 0
      : inArea.some((item) => item.slug === installer.slug)
        ? 1
        : 2;
  return unique
    .sort((a, b) => {
      const aPinned = Boolean(a.isFeatured ?? a.featured);
      const bPinned = Boolean(b.isFeatured ?? b.featured);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      const tierDelta = tier(a) - tier(b);
      if (tierDelta !== 0) return tierDelta;
      return a.name.localeCompare(b.name, "en-GB");
    })
    .slice(0, 3);
}
