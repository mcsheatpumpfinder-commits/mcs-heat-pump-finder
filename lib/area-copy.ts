import { AREA_ALIASES, AREA_INDEX_MINIMUM, canonicalAreaSlug } from "./area-paths";
import { countyGrantAnswer, nationForCounty } from "./grants";
import { getDirectory, getInstallersForArea, getParentCounty } from "./installers";
import type { Area, Installer } from "./types";

export type AreaFaq = { question: string; answer: string };

const PRIORITY_NOTES: Record<string, string> = {
  "greater-london":
    "London searches on this site are collected on this Greater London page, including homes in inner and outer boroughs. MCS Heat Pump Finder lists installers based in London and firms that say they cover the capital.",
  dorset:
    "Dorset coverage here includes coastal and inland towns named on the listings, such as Bournemouth, Dorchester, Bridport, Wimborne and Sherborne, rather than a single county-wide call centre.",
  lancashire:
    "Lancashire listings include firms based in Preston, Lancaster and nearby towns, plus installers who name the county in the areas they cover.",
  norfolk:
    "Norfolk coverage includes Norwich and the market towns named on installer records, from King's Lynn and Fakenham through to Great Yarmouth and Diss.",
  manchester:
    "Manchester is listed separately from the wider Greater Manchester county page. Use this page for firms based in Manchester or that name the city, and open Greater Manchester for the surrounding boroughs.",
  "greater-manchester":
    "Greater Manchester gathers the borough towns on the listings, including Manchester, Bury, Rochdale and Cheadle Hulme, so a city search and a county search do not have to share one thin page.",
  teesside:
    "Teesside on this directory covers the Middlesbrough, Stockton-on-Tees, Redcar and Hartlepool side of the listings, including firms that record Teesside alongside County Durham or North Yorkshire.",
  edinburgh:
    "Edinburgh searches, including the former City of Edinburgh label, are collected on this page. Listings include Portobello and other Edinburgh bases, plus firms that say they cover the Lothians.",
};

export function areaIntro(area: Area): string {
  const installers = getInstallersForArea(area);
  const parent = getParentCounty(area);
  const based = installers.filter((installer) =>
    area.kind === "region"
      ? installer.regions.some((region) => region === area.name)
      : installer.townNames.includes(area.name),
  ).length;
  const covering = Math.max(installers.length - based, 0);
  const districts = postcodeDistricts(installers);
  const towns = nearbyTownNames(area);
  const nation = nationForArea(area, parent);
  const grant = grantNote(area.name, nation);
  const priority = PRIORITY_NOTES[area.slug];

  const parts = [
    `${area.name} currently has ${countLabel(installers.length)} on MCS Heat Pump Finder.`,
    based > 0
      ? `${countLabel(based)} ${based === 1 ? "is" : "are"} based in ${area.name}${
          covering > 0 ? `, and ${countLabel(covering)} ${covering === 1 ? "lists" : "list"} it as a place they cover` : ""
        }.`
      : `The firms below cover ${area.name} from nearby bases.`,
  ];

  if (towns.length > 0 && area.kind === "region") {
    parts.push(`Town pages linked from this county include ${formatList(towns.slice(0, 6))}.`);
  } else if (parent && canonicalAreaSlug(parent.slug) !== canonicalAreaSlug(area.slug)) {
    parts.push(`${area.name} sits with the ${parent.name} listings.`);
  }

  if (districts.length > 0) {
    parts.push(`Postcode districts on these records include ${formatList(districts.slice(0, 8))}.`);
  }

  parts.push(grant);
  if (priority) parts.push(priority);
  if (area.count < AREA_INDEX_MINIMUM) {
    parts.push(
      `${area.name} has fewer than two installers listed directly, so this page stays out of search results and points to nearby firms.`,
    );
  }
  return parts.join(" ");
}

export function areaFaqs(area: Area): AreaFaq[] {
  const installers = getInstallersForArea(area);
  const parent = getParentCounty(area);
  const nation = nationForArea(area, parent);
  const towns = nearbyTownNames(area);
  const districts = postcodeDistricts(installers);
  const mcs = installers.filter((installer) => installer.mcsCertified).length;
  const faqs: AreaFaq[] = [
    {
      question: `How many heat pump installers cover ${area.name}?`,
      answer: `${area.name} currently has ${countLabel(installers.length)}${
        mcs > 0 ? `, of which ${mcs} ${mcs === 1 ? "is" : "are"} marked MCS certified from public records` : ""
      }. Featured listings, when a company has paid for placement, stay at the top.`,
    },
    {
      question: `What heat pump grant can I get in ${area.name}?`,
      answer: countyGrantAnswer(area.name, nation),
    },
    {
      question: `How do I request quotes from installers in ${area.name}?`,
      answer: `Choose up to three installers on this page and send the enquiry. MCS Heat Pump Finder receives it and passes it to the installers you selected. Confirm MCS certification and grant registration on the official registers before you sign.`,
    },
  ];

  if (towns.length > 0 && area.kind === "region") {
    faqs.splice(1, 0, {
      question: `Which towns in ${area.name} can I search?`,
      answer: `Open a town page for ${formatList(towns)}. Each page lists installers based there and firms that say they cover it.`,
    });
  } else if (districts.length > 0) {
    faqs.splice(1, 0, {
      question: `Which postcode districts appear for ${area.name}?`,
      answer: `Installer records for ${area.name} currently include ${formatList(districts)}. Search a full postcode on the homepage to see firms within about 30 miles.`,
    });
  }

  faqs.push({
    question: `Is MCS Heat Pump Finder the official MCS installer register for ${area.name}?`,
    answer:
      "No. MCS Heat Pump Finder is an independent directory and is not affiliated with or endorsed by MCS. Check the company on the MCS Find an Installer service before you book.",
  });

  return faqs;
}

function nationForArea(area: Area, parent: Area | undefined): "england" | "wales" | "scotland" {
  if (parent) return nationForCounty(parent.slug, parent.name);
  return nationForCounty(area.slug, area.name);
}

function grantNote(name: string, nation: "england" | "wales" | "scotland"): string {
  if (nation === "scotland") {
    return `${name} is in Scotland, so the England and Wales Boiler Upgrade Scheme £7,500 grant does not apply. Home Energy Scotland offers a grant of up to £7,500, or £9,000 for an eligible rural home, plus an optional interest-free loan.`;
  }
  if (nation === "wales") {
    return `Homes in ${name} can use the Boiler Upgrade Scheme, the Wales grant of £7,500 for an eligible air source heat pump. An MCS-certified installer deducts it from the quote.`;
  }
  return `Homes in ${name} can use the Boiler Upgrade Scheme, the England grant of £7,500 for an eligible air source heat pump. An MCS-certified installer deducts it from the quote.`;
}

function nearbyTownNames(area: Area): string[] {
  const directory = getDirectory();
  const group = directory.groups.find((item) => item.region.slug === area.slug);
  if (group) {
    return group.towns
      .filter((town) => town.count >= 1 && !(town.slug in AREA_ALIASES))
      .map((town) => town.name);
  }
  return [];
}

function postcodeDistricts(installers: Installer[]): string[] {
  const districts = new Set<string>();
  for (const installer of installers) {
    const match = installer.postcode.trim().toUpperCase().match(/^([A-Z]{1,2}\d[A-Z\d]?)/);
    if (match) districts.add(match[1]);
  }
  return [...districts].sort((a, b) => a.localeCompare(b, "en-GB"));
}

function countLabel(count: number): string {
  return count === 1 ? "1 installer" : `${count} installers`;
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
