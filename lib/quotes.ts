import { normalizePlaceName } from "./format";
import type { Installer } from "./types";

export type QuotePrefill = {
  company?: string;
  town?: string;
  postcode?: string;
  property?: string;
  heating?: string;
  nation?: string;
  propertyStatus?: string;
  grant?: string;
  heatPumpSize?: string;
  currentFuel?: string;
  tariff?: string;
  estimate?: string;
  homeAge?: string;
  readiness?: string;
  selectedInstallers?: string;
  notes?: string;
};

const PARAMS: { key: keyof QuotePrefill; param: string }[] = [
  { key: "postcode", param: "postcode" },
  { key: "property", param: "property" },
  { key: "heating", param: "heating" },
  { key: "nation", param: "nation" },
  { key: "propertyStatus", param: "status" },
  { key: "grant", param: "grant" },
  { key: "heatPumpSize", param: "size" },
  { key: "currentFuel", param: "fuel" },
  { key: "tariff", param: "tariff" },
  { key: "estimate", param: "estimate" },
];

export function locationQuoteHref(slug: string, prefill: QuotePrefill): string {
  const params = new URLSearchParams();
  params.set("quotes", "1");
  for (const { key, param } of PARAMS) {
    const value = prefill[key]?.trim();
    if (value) params.set(param, value);
  }
  return `/location/${slug}?${params.toString()}`;
}

export function readQuotePrefill(params: URLSearchParams, town: string): QuotePrefill {
  const read = (key: string) => {
    const value = params.get(key)?.trim();
    return value || undefined;
  };
  return {
    town,
    postcode: read("postcode"),
    property: read("property"),
    heating: read("heating"),
    nation: read("nation"),
    propertyStatus: read("status"),
    grant: read("grant"),
    heatPumpSize: read("size"),
    currentFuel: read("fuel"),
    tariff: read("tariff"),
    estimate: read("estimate"),
  };
}

export type QuoteInstallerOption = {
  slug: string;
  name: string;
  place: string;
};

export function toQuoteOptions(
  installers: Pick<Installer, "slug" | "name" | "town" | "regionLabel" | "postcode">[],
): QuoteInstallerOption[] {
  const seen = new Set<string>();
  const options: QuoteInstallerOption[] = [];
  for (const installer of installers) {
    if (seen.has(installer.slug)) continue;
    seen.add(installer.slug);
    const place = [normalizePlaceName(installer.town) || installer.regionLabel.trim(), installer.postcode]
      .filter(Boolean)
      .join(" · ");
    options.push({ slug: installer.slug, name: installer.name, place });
    if (options.length >= 12) break;
  }
  return options;
}

export function installerQuotePrefill(installer: {
  name: string;
  town: string;
  regionLabel: string;
}): QuotePrefill {
  const town = normalizePlaceName(installer.town) || installer.regionLabel.trim();
  return {
    company: installer.name,
    town: town || undefined,
  };
}

export function quoteDetailRows(prefill: QuotePrefill): { label: string; value: string }[] {
  const rows: { label: string; value: string | undefined }[] = [
    { label: "Installer", value: prefill.company },
    { label: "Town", value: prefill.town },
    { label: "Postcode", value: prefill.postcode },
    { label: "Country", value: prefill.nation },
    { label: "Property", value: prefill.property },
    { label: "Heating", value: prefill.heating },
    { label: "Status", value: prefill.propertyStatus },
    { label: "Grant", value: prefill.grant },
    { label: "Heat pump", value: prefill.heatPumpSize },
    { label: "Current fuel", value: prefill.currentFuel },
    { label: "Tariff", value: prefill.tariff },
    { label: "Estimate", value: prefill.estimate },
    { label: "Home age", value: prefill.homeAge },
    { label: "Readiness", value: prefill.readiness },
    {
      label: "Installers",
      value:
        prefill.selectedInstallers && prefill.selectedInstallers !== prefill.company
          ? prefill.selectedInstallers
          : undefined,
    },
  ];
  return rows.filter((row): row is { label: string; value: string } => Boolean(row.value));
}
