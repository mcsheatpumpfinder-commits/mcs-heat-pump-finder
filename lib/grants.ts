import { slugify } from "./format";

export type NationId = "england" | "wales" | "scotland" | "northern-ireland";
export type PropertyType =
  | "Detached"
  | "Semi-Detached"
  | "Terraced"
  | "Bungalow"
  | "Flat/Self-Build";
export type HeatingType =
  | "Mains Gas Boiler"
  | "Oil Boiler"
  | "LPG"
  | "Direct Electric"
  | "New/Self-Build";
export type PropertyStatus = "existing" | "new-build" | "self-build";

export type GrantAnswers = {
  nation: NationId;
  property: PropertyType;
  heating: HeatingType;
  status: PropertyStatus;
};

export type GrantTone = "eligible" | "check" | "outside";

export type GrantResult = {
  tone: GrantTone;
  eyebrow: string;
  title: string;
  summary: string;
  grantLabel: string;
  grantDetail: string;
  netCost: string | null;
  points: string[];
  nationLabel: string;
  officialHref: string;
  officialLabel: string;
};

export const BUS_NET_COST = "£2,500–£5,500";
export const TYPICAL_GROSS_COST = "£9,500–£14,000";
export const TYPICAL_NET_COST = "£2,000–£6,500";

const INSULATION_NOTE =
  "The cavity wall and loft insulation EPC requirement was removed for Boiler Upgrade Scheme applications in England and Wales. An EPC is still needed in most cases, and the installer confirms the rest.";

const SELF_BUILD_NOTE =
  "A custom self-build qualifies when you built it mainly yourself, it has never been occupied, and a developer has never owned it. A home built by a developer to sell does not qualify.";

const SCOTTISH_SLUGS = new Set([
  "aberdeenshire",
  "angus",
  "argyll-and-bute",
  "city-of-edinburgh",
  "clackmannanshire",
  "dumfries-and-galloway",
  "dundee-city",
  "east-ayrshire",
  "east-dunbartonshire",
  "east-lothian",
  "east-renfrewshire",
  "falkirk",
  "fife",
  "glasgow",
  "highland",
  "inverclyde",
  "midlothian",
  "moray",
  "na-h-eileanan-siar",
  "north-ayrshire",
  "north-east-scotland",
  "north-lanarkshire",
  "orkney",
  "perth-and-kinross",
  "renfrewshire",
  "scottish-borders",
  "shetland",
  "south-ayrshire",
  "south-lanarkshire",
  "stirling",
  "west-dunbartonshire",
  "west-lothian",
  "lothians",
]);

const WELSH_SLUGS = new Set([
  "anglesey",
  "blaenau-gwent",
  "bridgend",
  "caerphilly",
  "cardiff",
  "carmarthenshire",
  "ceredigion",
  "conwy",
  "cwmbran",
  "denbighshire",
  "flintshire",
  "gwent",
  "gwynedd",
  "isle-of-anglesey",
  "merthyr-tydfil",
  "monmouthshire",
  "neath-port-talbot",
  "newport",
  "north-wales",
  "pembrokeshire",
  "powys",
  "rhondda-cynon-taf",
  "south-wales",
  "swansea",
  "torfaen",
  "vale-of-glamorgan",
  "wrexham",
]);

const SCOTTISH_POSTCODE_AREAS = new Set([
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

export function postcodeArea(postcode: string): string {
  const match = postcode.trim().toUpperCase().match(/^([A-Z]{1,2})(?=\d)/);
  return match?.[1] ?? "";
}

export function isScottishInstaller(installer: {
  regions?: string[];
  regionLabel?: string;
  postcode?: string;
}): boolean {
  if (SCOTTISH_POSTCODE_AREAS.has(postcodeArea(installer.postcode ?? ""))) return true;
  const places = [...(installer.regions ?? []), installer.regionLabel ?? ""];
  return places.some((place) => SCOTTISH_SLUGS.has(slugify(place)) || /\bscotland\b/i.test(place));
}

export function installerGrantBadge(installer: {
  offersBusGrant: boolean;
  busGrantRegistered: boolean;
  regions?: string[];
  regionLabel?: string;
  postcode?: string;
}): string {
  const scotland = isScottishInstaller(installer);
  if (installer.offersBusGrant && !scotland) return "Offers £7,500 BUS grant";
  if (scotland) return "Home Energy Scotland Eligible";
  if (installer.busGrantRegistered) return "BUS grant registered";
  return "Ofgem MCS Registered";
}

export function nationForCounty(slug: string, name: string): "england" | "wales" | "scotland" {
  if (SCOTTISH_SLUGS.has(slug) || /\bscotland\b/i.test(name)) return "scotland";
  if (WELSH_SLUGS.has(slug) || /\bwales\b/i.test(name)) return "wales";
  return "england";
}

export function nationLabel(nation: NationId): string {
  if (nation === "england") return "England";
  if (nation === "wales") return "Wales";
  if (nation === "scotland") return "Scotland";
  return "Northern Ireland";
}

function flatPoint(property: PropertyType): string | null {
  if (property !== "Flat/Self-Build") return null;
  return "A flat can qualify when the heat pump serves that home and the building can take an outdoor unit. Leasehold blocks usually need the freeholder’s permission. If this is a self-build rather than a flat, tell the installer which one it is.";
}

export function buildGrantResult(answers: GrantAnswers): GrantResult {
  const country = nationLabel(answers.nation);
  const developerNewBuild = answers.status === "new-build";
  const noSystemToReplace = answers.heating === "New/Self-Build" && answers.status !== "self-build";
  const firstHeating = developerNewBuild || noSystemToReplace;
  const selfBuild = answers.status === "self-build";
  const offGas = answers.heating === "Oil Boiler" || answers.heating === "LPG";
  const flat = flatPoint(answers.property);

  if (answers.nation === "northern-ireland") {
    return {
      tone: "outside",
      eyebrow: "Northern Ireland",
      title: "Northern Ireland is outside the BUS and Home Energy Scotland schemes",
      summary:
        "The £7,500 Boiler Upgrade Scheme covers England and Wales. Home Energy Scotland covers Scotland. Northern Ireland runs separate energy schemes, and the amount on offer changes, so check the current support before you budget for a grant.",
      grantLabel: "No BUS or Home Energy Scotland grant",
      grantDetail:
        "Do not expect the English £7,500 grant to be deducted from a Northern Ireland quote.",
      netCost: null,
      points: [
        "You can still compare MCS-certified installers and ask which local scheme, if any, they can apply for.",
        "Confirm the funding in writing before you pay a deposit.",
      ],
      nationLabel: country,
      officialHref: "https://www.nihe.gov.uk/",
      officialLabel: "Northern Ireland Housing Executive",
    };
  }

  if (answers.nation === "scotland") {
    const points = [
      "The grant is up to £7,500, or £9,000 for an eligible rural home, and an interest-free loan can sit alongside it.",
      "Apply through Home Energy Scotland. This is not the English Boiler Upgrade Scheme, and the installer should not start funded work before the award is confirmed.",
      "The England and Wales change to cavity-wall and loft EPC rules does not decide a Scottish application. Home Energy Scotland confirms what your home needs.",
    ];
    if (flat) points.push(flat);
    if (firstHeating) {
      return {
        tone: "check",
        eyebrow: "Scotland · Home Energy Scotland",
        title: "A developer new build is outside Home Energy Scotland funding",
        summary: `Home Energy Scotland funding is aimed at existing homes in ${country}. A home built by a developer to sell does not follow the same route. A custom self-build — built mainly by you, never previously occupied, and never owned by a developer — should be checked with Home Energy Scotland before you rule the grant out.`,
        grantLabel: "Up to £7,500, or £9,000 for eligible rural homes",
        grantDetail:
          "Optional interest-free loan as well. Existing homes and qualifying self-builds are the usual applicants.",
        netCost: null,
        points,
        nationLabel: country,
        officialHref: "https://www.homeenergyscotland.org/",
        officialLabel: "Home Energy Scotland",
      };
    }
    if (selfBuild) points.unshift(SELF_BUILD_NOTE);
    return {
      tone: "eligible",
      eyebrow: "Scotland · Home Energy Scotland",
      title: selfBuild
        ? "Your self-build may qualify for Home Energy Scotland funding"
        : "You may qualify for a Home Energy Scotland grant and loan",
      summary: selfBuild
        ? `A custom self-build in ${country} that you built mainly yourself, that has never been occupied, and that a developer has never owned, can be put to Home Energy Scotland. Funding is up to £7,500, or £9,000 in an eligible rural area, plus an optional interest-free loan.`
        : `For an existing home in ${country}, Home Energy Scotland can offer a grant of up to £7,500 towards a heat pump, or £9,000 if the home is in an eligible rural area, plus an optional interest-free loan.`,
      grantLabel: "Up to £7,500, or £9,000 for eligible rural homes",
      grantDetail: "Optional interest-free loan. This is a grant and loan, not the English BUS.",
      netCost: null,
      points,
      nationLabel: country,
      officialHref: "https://www.homeenergyscotland.org/",
      officialLabel: "Home Energy Scotland",
    };
  }

  const busPoints = [
    INSULATION_NOTE,
    `A typical house is quoted at ${TYPICAL_GROSS_COST} before the grant, and ${BUS_NET_COST} after the £7,500 is taken off. The survey, heat pump size, radiators and a hot water cylinder move the figure.`,
    "Confirm the installer is MCS certified and registered to apply for the Boiler Upgrade Scheme before you sign.",
  ];
  if (offGas && !firstHeating) {
    busPoints.unshift(
      "Off the gas grid, an eligible home replacing oil or LPG can get £9,000 instead of £7,500 until 31 March 2027.",
    );
  }
  if (flat) busPoints.push(flat);

  if (firstHeating) {
    return {
      tone: "check",
      eyebrow: `${country} · Boiler Upgrade Scheme`,
      title: "A developer new build is outside the £7,500 BUS grant",
      summary: `The Boiler Upgrade Scheme in ${country} pays an MCS-certified installer to replace fossil-fuel or direct-electric heating in an existing home. A home built by a developer to sell does not qualify. A custom self-build does: go back and choose “Self-build (never previously occupied)” if you built it mainly yourself, it has never been occupied, and a developer has never owned it.`,
      grantLabel: "No BUS grant for a developer new build",
      grantDetail:
        "A qualifying self-build can still have the £7,500 deducted upfront by an MCS-certified installer. It is not a loan.",
      netCost: null,
      points: [SELF_BUILD_NOTE, ...busPoints],
      nationLabel: country,
      officialHref: "https://www.gov.uk/apply-boiler-upgrade-scheme",
      officialLabel: "Boiler Upgrade Scheme on GOV.UK",
    };
  }

  if (selfBuild) busPoints.unshift(SELF_BUILD_NOTE);

  return {
    tone: "eligible",
    eyebrow: `${country} · Boiler Upgrade Scheme`,
    title: selfBuild
      ? "Your self-build can qualify for the £7,500 Boiler Upgrade Scheme grant"
      : "You look eligible for the £7,500 Boiler Upgrade Scheme grant",
    summary: selfBuild
      ? `A custom self-build in ${country} can get the £7,500 grant when you built it mainly yourself, it has never been occupied, and a developer has never owned it. A developer-built new home cannot. An MCS-certified installer deducts the grant from the quote before you pay.`
      : `For an existing home in ${country}, an MCS-certified installer deducts the £7,500 grant from the quote before you pay. You do not apply to Ofgem yourself, and it is not a loan.`,
    grantLabel: "£7,500 BUS grant",
    grantDetail: "Deducted upfront by an MCS-certified installer. It is not a loan.",
    netCost: BUS_NET_COST,
    points: busPoints,
    nationLabel: country,
    officialHref: "https://www.gov.uk/apply-boiler-upgrade-scheme",
    officialLabel: "Boiler Upgrade Scheme on GOV.UK",
  };
}

export function countyGrantAnswer(name: string, nation: "england" | "wales" | "scotland"): string {
  if (nation === "scotland") {
    return `Homeowners in ${name} are outside the English Boiler Upgrade Scheme. Home Energy Scotland offers a grant of up to £7,500 towards a heat pump, or £9,000 for an eligible rural home, plus an optional interest-free loan. Apply before the installer starts funded work.`;
  }
  const country = nation === "wales" ? "Wales" : "England";
  return `Homeowners in ${name} can use the Boiler Upgrade Scheme, the ${country} grant of £7,500. An MCS-certified installer deducts it from the quote upfront. It is not a loan. A typical net install after the grant is ${BUS_NET_COST}. The cavity wall and loft insulation EPC requirement was removed for Boiler Upgrade Scheme applications in England and Wales.`;
}

export function countyInsulationAnswer(nation: "england" | "wales" | "scotland"): string {
  if (nation === "scotland") {
    return "The England and Wales rule change does not decide a Scottish application. Home Energy Scotland sets the insulation and EPC checks for its own grant and loan. Ask them, and your installer, what your home still needs.";
  }
  return "No. The cavity wall and loft insulation EPC requirement was removed for Boiler Upgrade Scheme applications in England and Wales. You will normally still need an Energy Performance Certificate, and the installer checks the property against the current scheme rules.";
}
