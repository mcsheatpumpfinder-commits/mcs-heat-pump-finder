/** Client-safe area URLs. Do not import the filesystem directory helpers from here. */
export const AREA_INDEX_MINIMUM = 2;

/** Overlapping place names that should resolve to one canonical /areas page. */
export const AREA_ALIASES: Record<string, string> = {
  london: "greater-london",
  "city-of-edinburgh": "edinburgh",
};

export function canonicalAreaSlug(slug: string): string {
  return AREA_ALIASES[slug] ?? slug;
}

export function areaHref(slug: string): string {
  return `/areas/${canonicalAreaSlug(slug)}`;
}

export function grantCheckerHref(areaName?: string): string {
  void areaName;
  return "/grant-checker";
}

export function calculatorHref(areaName?: string): string {
  void areaName;
  return "/calculator";
}

export function areaPageTitle(name: string): string {
  return `Heat Pump Installers in ${name} | MCS Heat Pump Finder`;
}

export function areaPageDescription(name: string, count: number): string {
  return `Compare ${count} MCS-certified heat pump installers covering ${name}. Check local grant eligibility and ask MCS Heat Pump Finder to pass your enquiry to the installers you choose.`;
}
