// Options for the Get a Quote form. Shared by the form itself (client), the
// Payload form definition (so submissions are labelled the same in /admin) and
// the industry pages that prefill the site type. Plain data only: this file is
// imported by a client component, so keep server-only imports out of it.

export const SITE_TYPES = [
  "Condominium / residential",
  "Commercial office",
  "Retail / mall",
  "Industrial / factory / warehouse",
  "Logistics",
  "Construction site",
  "School / campus",
  "Healthcare",
  "Hotel",
  "Dormitory",
  "Event / exhibition",
  "Other",
] as const;

// Security ranks follow the Progressive Wage Model ladder, which is what
// pricing depends on, plus concierge / customer service officers.
export const OFFICER_RANKS = [
  { key: "so", label: "Security Officer (SO)", short: "SO" },
  { key: "sso", label: "Senior Security Officer (SSO)", short: "SSO" },
  { key: "ss", label: "Security Supervisor (SS)", short: "SS" },
  { key: "sss", label: "Senior Security Supervisor (SSS)", short: "SSS" },
  { key: "cso", label: "Chief Security Officer (CSO)", short: "CSO" },
  { key: "concierge", label: "Concierge / Customer Service Officer", short: "Concierge" },
] as const;

export type RankKey = (typeof OFFICER_RANKS)[number]["key"];

/** Sent as the "ranks" field when the customer asks us to recommend. */
export const RANKS_NOT_SURE = "Not sure – please recommend";

export const MAX_PER_RANK = 99;

/**
 * e.g. "2 × Security Officer (SO), 1 × Security Supervisor (SS)", or with
 * `short` "2 × SO, 1 × SS" for tight spaces like the collapsed picker.
 */
export function summarizeRanks(counts: Partial<Record<RankKey, number>>, { short = false } = {}) {
  return OFFICER_RANKS.filter(({ key }) => (counts[key] ?? 0) > 0)
    .map((rank) => `${counts[rank.key]} × ${short ? rank.short : rank.label}`)
    .join(", ");
}

export const SHIFT_HOURS = [
  "Day shift (12h)",
  "Night shift (12h)",
  "24 hours (day + night)",
  "8-hour shift",
  "Event / ad hoc",
  "Not sure",
] as const;

export const DAYS_PER_WEEK = ["Mon–Fri", "Mon–Sat", "7 days", "One-off / event", "Not sure"] as const;

export const CONTRACT_LENGTHS = [
  "One-off event",
  "Under 3 months",
  "3–6 months",
  "1 year",
  "2 years or more",
  "Not sure",
] as const;

/** Sent for optional fields left blank, so email placeholders never print raw. */
export const NOT_PROVIDED = "Not provided";

// Industry page slug -> site type to preselect on /get-a-quote. Only
// industries that map cleanly to one option are listed.
const INDUSTRY_SITE_TYPES: Record<string, (typeof SITE_TYPES)[number]> = {
  "schools-higher-education": "School / campus",
  retail: "Retail / mall",
  manufacturing: "Industrial / factory / warehouse",
  healthcare: "Healthcare",
  "hotels-resorts": "Hotel",
  "commercial-real-estate": "Commercial office",
  "property-management": "Condominium / residential",
  logistics: "Logistics",
  dormitory: "Dormitory",
  "exhibition-trade-show": "Event / exhibition",
};

/** "/get-a-quote", with the site type preselected when the industry maps to one. */
export function quoteHref(industrySlug?: string | null) {
  const siteType = industrySlug ? INDUSTRY_SITE_TYPES[industrySlug] : undefined;
  return siteType ? `/get-a-quote?siteType=${encodeURIComponent(siteType)}` : "/get-a-quote";
}
