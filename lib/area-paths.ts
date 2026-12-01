/** Client-safe area URLs. Do not import the filesystem directory helpers from here. */
export const AREA_INDEX_MINIMUM = 2;

export function areaHref(slug: string): string {
  return `/areas/${slug}`;
}

export function grantCheckerHref(areaName: string): string {
  return `/grant-checker?area=${encodeURIComponent(areaName)}`;
}

export function calculatorHref(areaName: string): string {
  return `/calculator?area=${encodeURIComponent(areaName)}`;
}

export function areaPageTitle(name: string): string {
  return `MCS Heat Pump Installers in ${name} | £7,500 BUS Grant Approved`;
}

export function areaPageDescription(name: string, count: number): string {
  return `Compare ${count} verified MCS heat pump installers in ${name}. Check £7,500 Boiler Upgrade Scheme eligibility and request free local quotes—no spam.`;
}
