import type { Installer } from "./types";

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isYes(value: string): boolean {
  return ["yes", "true", "y", "1"].includes(value.trim().toLowerCase());
}

export function isMissing(value: string): boolean {
  const normalised = value.trim().toLowerCase();
  return (
    !normalised ||
    [
      "n/a",
      "na",
      "none",
      "-",
      "not listed",
      "area not listed",
      "not available",
      "unknown",
      "null",
    ].includes(normalised)
  );
}

/**
 * Collapse location labels so duplicate town pages are not created.
 * "Bournemouth area" → "Bournemouth". "Kilsyth, Glasgow" → "Kilsyth".
 */
export function normalizePlaceName(value: string): string {
  let trimmed = value.trim().replace(/\s+/g, " ");
  const comma = trimmed.indexOf(",");
  if (comma !== -1) trimmed = trimmed.slice(0, comma).trim();
  trimmed = trimmed.replace(/\s+area$/i, "").trim();
  if (!trimmed || isMissing(trimmed)) return "";
  return trimmed;
}

export function installerPlaceLine(installer: { town: string; regionLabel: string }): string {
  const town = normalizePlaceName(installer.town);
  const region = isMissing(installer.regionLabel) ? "" : installer.regionLabel.trim();
  return [town, region].filter(Boolean).join(" · ");
}

export function toTelHref(phone: string): string {
  const compact = phone.replace(/[^\d+]/g, "");
  if (!compact) return "";
  if (compact.startsWith("+")) return `tel:${compact}`;
  if (compact.startsWith("00")) return `tel:+${compact.slice(2)}`;
  if (compact.startsWith("0")) return `tel:+44${compact.slice(1)}`;
  return `tel:${compact}`;
}

export function phoneE164(phone: string): string {
  return toTelHref(phone).replace(/^tel:/, "");
}

export function websiteHref(value: string): string {
  if (isMissing(value)) return "";
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function installerWebsite(installer: { websiteUrl?: string; website?: string }): string {
  return installer.websiteUrl || installer.website || "";
}

export function websiteLabel(value: string): string {
  try {
    return new URL(value).host.replace(/^www\./, "");
  } catch {
    return value.replace(/^https?:\/\//i, "");
  }
}

export function placeAliases(name: string): string[] {
  const aliases = [name];
  const upon = name.match(/^(.+?) upon /i);
  if (upon && upon[1].length >= 5) aliases.push(upon[1]);
  const byThe = name.match(/^(.+?)-by-the-/i);
  if (byThe && byThe[1].length >= 5) aliases.push(byThe[1]);
  const on = name.match(/^(.+?)-on-/i);
  if (on && on[1].length >= 5) aliases.push(on[1]);
  return [...new Set(aliases)];
}

export function textMentionsPlace(text: string, placeName: string): boolean {
  if (!text || !placeName) return false;
  return placeAliases(placeName).some((alias) => {
    const escaped = alias
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/[\s-]+/g, "[\\s-]+");
    const pattern = new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?=$|[^A-Za-z0-9])`, "gi");
    for (const match of text.matchAll(pattern)) {
      const index = match.index ?? 0;
      const window = text.slice(Math.max(0, index - 16), index + alias.length + 8);
      if (/^durham$/i.test(alias) && /county[\s-]+durham/i.test(window)) continue;
      return true;
    }
    return false;
  });
}

export function compareInstallers<T extends { featured?: boolean; isFeatured?: boolean; name: string }>(
  a: T,
  b: T,
) {
  const aPinned = Boolean(a.isFeatured ?? a.featured);
  const bPinned = Boolean(b.isFeatured ?? b.featured);
  if (aPinned !== bPinned) return aPinned ? -1 : 1;
  return a.name.localeCompare(b.name, "en-GB");
}

export function filterInstallers(
  installers: Installer[],
  query: string,
  mcsOnly: boolean,
  busOnly: boolean,
): Installer[] {
  const normalised = query.trim().toLowerCase().replace(/\s+/g, " ");
  const compactQuery = normalised.replace(/\s+/g, "");
  const term = normalised.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
  const termPattern = term ? new RegExp(`(?:^|[^a-z0-9])${term}(?=$|[^a-z0-9])`, "i") : null;

  return installers
    .filter((installer) => {
      if (mcsOnly && !installer.mcsCertified) return false;
      if (busOnly && !installer.offersBusGrant) return false;
      if (!normalised || !termPattern) return true;
      const haystack = [
        installer.name,
        installer.town,
        ...installer.townNames,
        installer.regionLabel,
        ...installer.regions,
        installer.postcode,
      ].join(" ");
      if (termPattern.test(haystack)) return true;
      const compactPostcode = installer.postcode.toLowerCase().replace(/\s+/g, "");
      return compactQuery.length >= 2 && compactPostcode.includes(compactQuery);
    })
    .sort(compareInstallers);
}

/**
 * Card blurbs repeat certification lines that are shown as pills.
 * Strip those phrases so the paragraph can focus on place and specialisms.
 */
export function listingCardSummary(summary: string): string {
  let text = summary.replace(/\s+/g, " ").trim();
  if (!text) return "";

  const phrases: Array<[RegExp, string]> = [
    [/\.\s*It states it is an MCS[-\s]certified installer,\s*/gi, ". It "],
    [/\.\s*It states it is MCS[-\s]certified,\s*/gi, ". It "],
    [/\bthat shows the MCS[-\s]certified (?:logo|mark) and\b/gi, "that"],
    [/\bthat displays the MCS[-\s]certified (?:installer logo|logo|mark) and\b/gi, "that"],
    [/\b(?:showing|displaying|shows|displays) the MCS[-\s]certified (?:installer logo|logo|mark)\b/gi, ""],
    [/\bthat is MCS[-\s]certified for\b/gi, "of"],
    [/\bthat is MCS[-\s]certified and\b/gi, "that is"],
    [/\bthat states it is MCS[-\s]certified through\b/gi, "that is certified through"],
    [/\bthat states it is MCS[-\s]certified and\b/gi, "that"],
    [/\b(?:that|it) states it is MCS[-\s]certified\b/gi, ""],
    [/\band states its engineers are MCS[-\s]certified\b/gi, ""],
    [/\bas an MCS[-\s]certified installer\b/gi, ""],
    [/\bbecame MCS[-\s]certified\b/gi, "is certified"],
    [/\ban MCS[-\s]certified installer of\b/gi, "an installer of"],
    [/\bMCS[-\s]certified installer of\b/gi, "installer of"],
    [/,?\s*MCS[-\s]certified and\b/gi, " and"],
    [/\band MCS[-\s]certified\b/gi, ""],
    [/\bMCS[-\s]certified,\s*/gi, ""],
    [/\bBUS grant registered\b/gi, ""],
    [/\bMCS[-\s]certified\b/gi, ""],
  ];

  for (const [pattern, replacement] of phrases) text = text.replace(pattern, replacement);

  text = text
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/,\s*,+/g, ", ")
    .replace(/,\s*\./g, ".")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+and\s+(?=[.,])/gi, "")
    .replace(/\bthat\s+(?=[.,])/gi, "")
    .replace(/\bthat is and\b/gi, "that")
    .replace(/\bis and\b/gi, "")
    .replace(/,\s+and\b/gi, " and")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/^[,.\s]+/, "")
    .replace(/[,\s]+$/g, "")
    .trim();

  if (!text) return "";
  if (!/[.!?]$/.test(text)) text += ".";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function initials(name: string): string {
  const words = name
    .replace(/&/g, " ")
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word && !/^(ltd|limited|and|the|of|co)$/i.test(word));
  const letters = words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "");
  return letters.join("") || "HP";
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
