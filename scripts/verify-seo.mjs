import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const siteUrl = "https://mcsheatpumpfinder.co.uk";

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function htmlPathFor(urlPath) {
  const clean = urlPath === "/" ? "" : urlPath.replace(/\/+$/, "");
  const candidates = [
    path.join(outDir, clean, "index.html"),
    path.join(outDir, `${clean}.html`),
    clean === "" ? path.join(outDir, "index.html") : null,
  ].filter(Boolean);
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

function canonicalFrom(html) {
  const match = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i);
  if (!match) return null;
  const href = match[0].match(/href=["']([^"']+)["']/i);
  return href?.[1] ?? null;
}

function parseRedirects(text) {
  const map = new Map();
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [source, destination, code] = trimmed.split(/\s+/);
    map.set(source, { destination, code: code ?? "302" });
  }
  return map;
}

if (!fs.existsSync(outDir)) {
  fail("Static export folder out/ is missing. Run the production build first.");
  process.exit(1);
}

const redirectsFile = fs.existsSync(path.join(outDir, "_redirects"))
  ? path.join(outDir, "_redirects")
  : path.join(root, "public/_redirects");
const redirects = parseRedirects(read(redirectsFile));

const samples = [
  ["/county/greater-london", "/areas/greater-london"],
  ["/county/lancashire", "/areas/lancashire"],
  ["/county/dorset", "/areas/dorset"],
  ["/location/manchester", "/areas/manchester"],
  ["/installers/bradford", "/areas/bradford"],
  ["/location/london", "/areas/greater-london"],
  ["/county/london", "/areas/greater-london"],
  ["/location/kilsyth-glasgow", "/areas/glasgow"],
  ["/upgrade", "/featured-placement"],
];

for (const [source, expected] of samples) {
  const rule = redirects.get(source);
  if (!rule) {
    fail(`Missing redirect for ${source}`);
    continue;
  }
  if (rule.code !== "301") fail(`${source} is not a 301 redirect`);
  if (rule.destination !== expected) {
    fail(`${source} redirects to ${rule.destination}, expected ${expected}`);
  }
  const targetFile = htmlPathFor(expected);
  if (!targetFile) fail(`Redirect target ${expected} is not a built page`);
}

const sitemapPath = htmlPathFor("/sitemap.xml") ?? path.join(outDir, "sitemap.xml");
if (!fs.existsSync(sitemapPath)) {
  fail("sitemap.xml was not generated");
  process.exit(1);
}

const sitemap = read(sitemapPath);
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (urls.length === 0) fail("sitemap.xml contains no URLs");

for (const url of urls) {
  if (!url.startsWith(siteUrl)) {
    fail(`Sitemap URL is not on the canonical host: ${url}`);
    continue;
  }
  const pathname = url.slice(siteUrl.length) || "/";
  if (
    pathname.startsWith("/location/") ||
    pathname.startsWith("/county/") ||
    pathname.startsWith("/installers/") ||
    pathname === "/upgrade" ||
    pathname.includes("?")
  ) {
    fail(`Sitemap includes a non-canonical URL: ${url}`);
    continue;
  }
  const file = htmlPathFor(pathname);
  if (!file) {
    fail(`Sitemap URL has no built HTML page: ${url}`);
    continue;
  }
  const canonical = canonicalFrom(read(file));
  const expected = pathname === "/" ? siteUrl : `${siteUrl}${pathname}`;
  const expectedSlash = `${expected}/`;
  if (!canonical) {
    fail(`Sitemap URL is missing a canonical tag: ${url}`);
    continue;
  }
  if (canonical !== expected && canonical !== expectedSlash && canonical !== url) {
    fail(`Sitemap URL ${url} canonicalises to ${canonical}`);
  }
}

if (process.exitCode) {
  console.error("SEO verification failed.");
  process.exit(process.exitCode);
}

console.log(
  `SEO verification passed: ${samples.length} legacy redirects and ${urls.length} canonical sitemap URLs.`,
);
