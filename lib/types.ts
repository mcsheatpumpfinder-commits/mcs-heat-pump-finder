export type Installer = {
  slug: string;
  name: string;
  town: string;
  townNames: string[];
  regions: string[];
  regionLabel: string;
  postcode: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  phoneHref: string;
  website: string;
  websiteUrl: string;
  email: string;
  mcsCertified: boolean;
  mcsCertificateNumber: string;
  offersBusGrant: boolean;
  busGrantRegistered: boolean;
  featured: boolean;
  isFeatured: boolean;
  verified: boolean;
  summary: string;
  sourceFile: string;
  serviceAreas: { name: string; slug: string }[];
};

export type Area = {
  name: string;
  slug: string;
  kind: "town" | "region";
  count: number;
};

export type RegionGroup = {
  region: Area;
  towns: Area[];
};

export type DirectoryStats = {
  total: number;
  mcs: number;
  bus: number;
  featured: number;
};

export type Directory = {
  installers: Installer[];
  areas: Area[];
  groups: RegionGroup[];
  otherAreas: Area[];
  stats: DirectoryStats;
};
