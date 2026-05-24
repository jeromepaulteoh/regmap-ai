export type IndicatorId =
  | "6.1"
  | "6.2"
  | "6.3"
  | "6.4"
  | "6.5"
  | "7.1"
  | "7.2"
  | "7.3"
  | "7.4"
  | "7.5";

export type Indicator = {
  id: IndicatorId;
  pillar: 6 | 7;
  title: string;
  short: string;
  standard: string;
};

export const INDICATORS: Indicator[] = [
  {
    id: "6.1",
    pillar: 6,
    title: "Ban & Local Processing Requirements",
    short: "Local processing",
    standard:
      "No outright ban on cross-border transfers and no requirement that personal data be processed exclusively within national territory.",
  },
  {
    id: "6.2",
    pillar: 6,
    title: "Local Storage Requirements",
    short: "Local storage",
    standard:
      "No mandatory data localisation. Where storage in-country is required, it should be limited, proportionate, and tied to a defined public-interest objective.",
  },
  {
    id: "6.3",
    pillar: 6,
    title: "Infrastructure Requirements",
    short: "Local infrastructure",
    standard:
      "No requirement to use only domestic infrastructure, in-country data centres, or domestically owned cloud providers for processing personal data.",
  },
  {
    id: "6.4",
    pillar: 6,
    title: "Conditional Flow Regimes",
    short: "Conditional flows",
    standard:
      "Cross-border transfers permitted under proportionate safeguards (adequacy, SCCs, BCRs, certifications, or equivalent legal instruments) without prior regulator approval as a general rule.",
  },
  {
    id: "6.5",
    pillar: 6,
    title: "Data Transfer Commitments",
    short: "Transfer commitments",
    standard:
      "Binding commitment in trade or international agreements to enable cross-border data flows with appropriate safeguards.",
  },
  {
    id: "7.1",
    pillar: 7,
    title: "Comprehensive Data-Protection Framework",
    short: "Data-protection law",
    standard:
      "A comprehensive law covering data subject rights, lawful bases, accountability, supervisory authority, sanctions, and remedies — applied uniformly across sectors.",
  },
  {
    id: "7.2",
    pillar: 7,
    title: "Dedicated Cybersecurity Framework",
    short: "Cybersecurity law",
    standard:
      "A dedicated cybersecurity statute defining critical-information-infrastructure obligations, incident reporting, and a competent national authority.",
  },
  {
    id: "7.3",
    pillar: 7,
    title: "Minimum Data-Retention Requirements",
    short: "Retention",
    standard:
      "Retention obligations are explicit, time-limited, and subject to data-minimisation; indefinite or excessive retention is restricted.",
  },
  {
    id: "7.4",
    pillar: 7,
    title: "DPIA / DPO Requirements",
    short: "DPIA / DPO",
    standard:
      "DPIAs required for high-risk processing; appointment of a Data Protection Officer required for controllers/processors meeting risk or scale thresholds.",
  },
  {
    id: "7.5",
    pillar: 7,
    title: "Government Access to Personal Data",
    short: "Government access",
    standard:
      "Government access is bounded by law, necessity and proportionality, with judicial oversight and avenues for redress for affected data subjects.",
  },
];

export const PILLARS = {
  6: {
    id: 6,
    title: "Cross-Border Data Policies",
    description:
      "How national rules govern the movement of personal and non-personal data across borders.",
    indicators: INDICATORS.filter((i) => i.pillar === 6),
  },
  7: {
    id: 7,
    title: "Domestic Data Protection & Privacy",
    description:
      "How domestic frameworks protect personal data, define obligations, and bound government access.",
    indicators: INDICATORS.filter((i) => i.pillar === 7),
  },
} as const;

export function getIndicator(id: IndicatorId) {
  return INDICATORS.find((i) => i.id === id)!;
}
