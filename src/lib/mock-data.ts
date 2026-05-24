import type { IndicatorId } from "./rdtii";

export type JurisdictionCode = "SG" | "VN" | "ID" | "TH";
export type Jurisdiction = {
  code: JurisdictionCode;
  name: string;
  flag: string;
};

export const JURISDICTIONS: Jurisdiction[] = [
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩" },
  { code: "TH", name: "Thailand", flag: "🇹🇭" },
];

export type SourceType = "official-gazette" | "government-portal" | "statute" | "decree";
export type PipelineStage =
  | "ingested"
  | "ocr"
  | "structured"
  | "evidence"
  | "mapped"
  | "ready";

export type Law = {
  id: string;
  jurisdiction: JurisdictionCode;
  shortTitle: string;
  fullTitle: string;
  citationKey: string;
  yearEnacted: number;
  language: string;
  sourceUrl: string;
  sourceType: SourceType;
  publicationDate: string;
  retrievalDate: string;
  pages: number;
  authenticity: "verified" | "unverified";
  pipeline: {
    stage: PipelineStage;
    inFlight?: PipelineStage;
    progress: number;
  };
};

export const LAWS: Law[] = [
  {
    id: "sg-pdpa",
    jurisdiction: "SG",
    shortTitle: "PDPA 2012 (rev. 2020)",
    fullTitle: "Personal Data Protection Act 2012 (with 2020 Amendment Act)",
    citationKey: "Act 26 of 2012",
    yearEnacted: 2012,
    language: "English",
    sourceUrl: "https://sso.agc.gov.sg/Act/PDPA2012",
    sourceType: "statute",
    publicationDate: "2012-10-15",
    retrievalDate: "2026-04-22",
    pages: 142,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
  {
    id: "sg-cyber",
    jurisdiction: "SG",
    shortTitle: "Cybersecurity Act 2018",
    fullTitle: "Cybersecurity Act 2018 (No. 9 of 2018)",
    citationKey: "Act 9 of 2018",
    yearEnacted: 2018,
    language: "English",
    sourceUrl: "https://sso.agc.gov.sg/Act/CA2018",
    sourceType: "statute",
    publicationDate: "2018-03-12",
    retrievalDate: "2026-04-22",
    pages: 78,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
  {
    id: "vn-cyber-2018",
    jurisdiction: "VN",
    shortTitle: "Law on Cybersecurity 2018",
    fullTitle: "Law No. 24/2018/QH14 on Cybersecurity",
    citationKey: "Law 24/2018/QH14",
    yearEnacted: 2018,
    language: "Vietnamese",
    sourceUrl: "https://english.luatvietnam.vn/cybersecurity-law-2018",
    sourceType: "statute",
    publicationDate: "2018-06-12",
    retrievalDate: "2026-04-23",
    pages: 36,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
  {
    id: "vn-decree-53",
    jurisdiction: "VN",
    shortTitle: "Decree 53/2022/ND-CP",
    fullTitle:
      "Decree No. 53/2022/ND-CP detailing the Law on Cybersecurity (data localisation provisions)",
    citationKey: "Decree 53/2022/ND-CP",
    yearEnacted: 2022,
    language: "Vietnamese",
    sourceUrl: "https://vanban.chinhphu.vn/53-2022-ND-CP",
    sourceType: "decree",
    publicationDate: "2022-08-15",
    retrievalDate: "2026-04-23",
    pages: 28,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
  {
    id: "vn-pdpd-2023",
    jurisdiction: "VN",
    shortTitle: "PDPD (Decree 13/2023)",
    fullTitle:
      "Decree No. 13/2023/ND-CP on Personal Data Protection",
    citationKey: "Decree 13/2023/ND-CP",
    yearEnacted: 2023,
    language: "Vietnamese",
    sourceUrl: "https://vanban.chinhphu.vn/13-2023-ND-CP",
    sourceType: "decree",
    publicationDate: "2023-04-17",
    retrievalDate: "2026-05-08",
    pages: 44,
    authenticity: "verified",
    pipeline: {
      stage: "evidence",
      inFlight: "mapped",
      progress: 72,
    },
  },
  {
    id: "id-pdp",
    jurisdiction: "ID",
    shortTitle: "PDP Law 27/2022",
    fullTitle:
      "Law No. 27 of 2022 on Personal Data Protection (UU PDP)",
    citationKey: "UU 27/2022",
    yearEnacted: 2022,
    language: "Bahasa Indonesia",
    sourceUrl: "https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022",
    sourceType: "official-gazette",
    publicationDate: "2022-10-17",
    retrievalDate: "2026-04-25",
    pages: 56,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
  {
    id: "th-pdpa",
    jurisdiction: "TH",
    shortTitle: "PDPA 2019 (B.E. 2562)",
    fullTitle:
      "Personal Data Protection Act B.E. 2562 (2019)",
    citationKey: "PDPA B.E. 2562",
    yearEnacted: 2019,
    language: "Thai",
    sourceUrl: "https://www.ratchakitcha.soc.go.th/PDPA-2562",
    sourceType: "official-gazette",
    publicationDate: "2019-05-27",
    retrievalDate: "2026-04-26",
    pages: 64,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
  {
    id: "th-cyber",
    jurisdiction: "TH",
    shortTitle: "Cybersecurity Act 2019",
    fullTitle:
      "Cybersecurity Act B.E. 2562 (2019)",
    citationKey: "Cybersec B.E. 2562",
    yearEnacted: 2019,
    language: "Thai",
    sourceUrl: "https://www.ratchakitcha.soc.go.th/CYBER-2562",
    sourceType: "official-gazette",
    publicationDate: "2019-05-27",
    retrievalDate: "2026-04-26",
    pages: 48,
    authenticity: "verified",
    pipeline: { stage: "ready", progress: 100 },
  },
];

export type Provision = {
  id: string;
  lawId: string;
  article: string;
  paragraph?: string;
  page: number;
  anchor: string; // matches data-anchor on <p> tags in the document viewer
  text: string;
  language: string;
};

export const PROVISIONS: Provision[] = [
  // Vietnam Decree 53/2022 — Article 26 (the hero document)
  {
    id: "p-vn53-26-1",
    lawId: "vn-decree-53",
    article: "Article 26",
    paragraph: "1",
    page: 4,
    anchor: "art-26-p1",
    text: "This Article details the data to be stored in Vietnam pursuant to point a, clause 3, Article 26 of the Law on Cybersecurity, and the duration of storage and the requirements for establishing branches or representative offices in Vietnam by foreign enterprises providing services on telecommunications networks, the Internet and value-added services in cyberspace.",
    language: "en",
  },
  {
    id: "p-vn53-26-2",
    lawId: "vn-decree-53",
    article: "Article 26",
    paragraph: "2",
    page: 4,
    anchor: "art-26-p2",
    text: "Data required to be stored in Vietnam includes: (a) personal data of service users in Vietnam; (b) data created by service users in Vietnam, including account names, service usage time, credit card information, email addresses, IP addresses of the most recent log-in and log-out, and registered phone numbers associated with the account or data; (c) data on relationships of service users in Vietnam, including friends and groups with which the user connects or interacts.",
    language: "en",
  },
  {
    id: "p-vn53-26-3",
    lawId: "vn-decree-53",
    article: "Article 26",
    paragraph: "3",
    page: 4,
    anchor: "art-26-p3",
    text: "The minimum period for data storage prescribed in clause 2 of this Article is 24 (twenty-four) months. System logs serving investigation and handling of violations of the law on cybersecurity must be stored for a minimum of 12 (twelve) months.",
    language: "en",
  },
  {
    id: "p-vn53-26-4",
    lawId: "vn-decree-53",
    article: "Article 26",
    paragraph: "4",
    page: 4,
    anchor: "art-26-p4",
    text: "Foreign enterprises engaged in business activities falling within one or more services prescribed in clause 1 of this Article that violate Vietnamese law on cybersecurity, used to harm the national security or social order and safety of Vietnam, are required to store data prescribed in clause 2 of this Article in Vietnam and establish a branch or representative office in Vietnam.",
    language: "en",
  },
  {
    id: "p-vn53-26-5",
    lawId: "vn-decree-53",
    article: "Article 26",
    paragraph: "5",
    page: 5,
    anchor: "art-26-p5",
    text: "The Minister of Public Security shall, on a case-by-case basis, request in writing the foreign enterprise specified in clause 4 of this Article to store data in Vietnam and to establish a branch or representative office in Vietnam, and shall notify the Prime Minister of the result.",
    language: "en",
  },

  // Vietnam Cybersecurity Law 2018
  {
    id: "p-vn24-26",
    lawId: "vn-cyber-2018",
    article: "Article 26",
    paragraph: "3(a)",
    page: 14,
    anchor: "vn24-26-3a",
    text: "Domestic and foreign enterprises providing services on telecommunications networks, the Internet, and value-added services in cyberspace in Vietnam that collect, exploit, analyse or process data on personal information... must store such data in Vietnam for a period of time as stipulated by the Government.",
    language: "en",
  },

  // Vietnam PDPD 2023
  {
    id: "p-vn-pdpd-25",
    lawId: "vn-pdpd-2023",
    article: "Article 25",
    paragraph: "1",
    page: 18,
    anchor: "vn-pdpd-25-1",
    text: "Cross-border transfer of personal data of Vietnamese citizens shall be permitted only where the data controller or data processor has prepared a Transfer Impact Assessment Dossier and has notified the Department of Cybersecurity and High-Tech Crime Prevention and Control.",
    language: "en",
  },
  {
    id: "p-vn-pdpd-36",
    lawId: "vn-pdpd-2023",
    article: "Article 36",
    paragraph: "2",
    page: 26,
    anchor: "vn-pdpd-36-2",
    text: "Controllers and processors processing personal data of more than 100,000 data subjects, or sensitive personal data, shall designate a Data Protection Officer and notify the competent authority within 30 days.",
    language: "en",
  },

  // Singapore PDPA 2012
  {
    id: "p-sg-pdpa-26",
    lawId: "sg-pdpa",
    article: "Section 26",
    paragraph: "(1)",
    page: 41,
    anchor: "sg-pdpa-26-1",
    text: "An organisation must not transfer any personal data to a country or territory outside Singapore except in accordance with requirements prescribed under this Act to ensure that organisations provide a standard of protection to personal data so transferred that is comparable to the protection under this Act.",
    language: "en",
  },
  {
    id: "p-sg-pdpa-13",
    lawId: "sg-pdpa",
    article: "Section 13",
    paragraph: "",
    page: 23,
    anchor: "sg-pdpa-13",
    text: "An organisation must not collect, use or disclose personal data about an individual unless the individual gives, or is deemed to have given, his or her consent to the collection, use or disclosure (subject to the exceptions in the First Schedule).",
    language: "en",
  },
  {
    id: "p-sg-pdpa-25",
    lawId: "sg-pdpa",
    article: "Section 25",
    paragraph: "",
    page: 39,
    anchor: "sg-pdpa-25",
    text: "An organisation must cease to retain its documents containing personal data, or remove the means by which the personal data can be associated with particular individuals, as soon as it is reasonable to assume that the purpose for which that personal data was collected is no longer being served by retention.",
    language: "en",
  },
  {
    id: "p-sg-pdpa-11",
    lawId: "sg-pdpa",
    article: "Section 11",
    paragraph: "(3)",
    page: 21,
    anchor: "sg-pdpa-11-3",
    text: "An organisation must designate one or more individuals to be responsible for ensuring that the organisation complies with this Act (the data protection officer).",
    language: "en",
  },

  // Singapore Cybersecurity Act
  {
    id: "p-sg-cyber-7",
    lawId: "sg-cyber",
    article: "Section 7",
    paragraph: "(1)",
    page: 12,
    anchor: "sg-cyber-7-1",
    text: "The Commissioner may, by notice in writing, designate a computer or computer system as a critical information infrastructure (CII) for the purposes of this Act if the Commissioner is satisfied that the computer or computer system is necessary for the continuous delivery of an essential service.",
    language: "en",
  },

  // Indonesia PDP Law
  {
    id: "p-id-pdp-56",
    lawId: "id-pdp",
    article: "Article 56",
    paragraph: "(1)",
    page: 31,
    anchor: "id-pdp-56-1",
    text: "Personal Data Controllers may transfer Personal Data outside the territory of the Republic of Indonesia provided that the country of destination of the Personal Data transfer has a level of Personal Data protection that is at least equivalent to that provided for in this Law.",
    language: "en",
  },
  {
    id: "p-id-pdp-53",
    lawId: "id-pdp",
    article: "Article 53",
    paragraph: "(1)",
    page: 28,
    anchor: "id-pdp-53-1",
    text: "Personal Data Controllers must appoint a Data Protection Officer in the case of: (a) processing for public services; (b) the core activities of the Controller require regular and systematic monitoring of Personal Data on a large scale; (c) the core activities of the Controller consist of processing Personal Data on a large scale relating to specific Personal Data and/or Personal Data relating to criminal acts.",
    language: "en",
  },
  {
    id: "p-id-pdp-46",
    lawId: "id-pdp",
    article: "Article 46",
    paragraph: "(1)",
    page: 25,
    anchor: "id-pdp-46-1",
    text: "In the event that there is a failure of Personal Data protection, the Personal Data Controller must notify in writing within 3x24 hours at the latest to the Personal Data Subject and the Authority.",
    language: "en",
  },

  // Thailand PDPA
  {
    id: "p-th-pdpa-28",
    lawId: "th-pdpa",
    article: "Section 28",
    paragraph: "",
    page: 22,
    anchor: "th-pdpa-28",
    text: "The Data Controller shall not send or transfer the Personal Data to a foreign country, unless the destination country or international organisation that receives such Personal Data has adequate data protection standards, and such transfer is carried out in compliance with the rules for the protection of personal data prescribed by the Committee.",
    language: "en",
  },
  {
    id: "p-th-pdpa-41",
    lawId: "th-pdpa",
    article: "Section 41",
    paragraph: "",
    page: 30,
    anchor: "th-pdpa-41",
    text: "The Data Controller and the Data Processor shall designate a Data Protection Officer in cases where the activities of the Data Controller or Data Processor in the collection, use or disclosure of Personal Data require regular monitoring of the Personal Data or the system, due to having Personal Data on a large scale.",
    language: "en",
  },
];

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type ReviewState =
  | "ai-suggested"
  | "pending-review"
  | "approved"
  | "rejected"
  | "revised";

export type AuditEvent = {
  ts: string;
  actor: string;
  action: string;
  note?: string;
};

export type Mapping = {
  id: string;
  provisionId: string;
  pillarId: 6 | 7;
  indicatorId: IndicatorId;
  evidenceQuote: string;
  legalEffect: string;
  confidence: number;
  risk: RiskLevel;
  state: ReviewState;
  flags?: string[]; // e.g. ["citation-fidelity", "low-confidence"]
  createdAt: string;
  approvedAt?: string;
  auditTrail: AuditEvent[];
};

export const MAPPINGS: Mapping[] = [
  {
    id: "m-vn53-loc",
    provisionId: "p-vn53-26-2",
    pillarId: 6,
    indicatorId: "6.2",
    evidenceQuote:
      "Data required to be stored in Vietnam includes: (a) personal data of service users in Vietnam; (b) data created by service users in Vietnam… (c) data on relationships of service users in Vietnam.",
    legalEffect:
      "Imposes a hard data-localisation obligation on covered service providers: three categories of personal and behavioural data must be stored physically in-country.",
    confidence: 94,
    risk: "high",
    state: "pending-review",
    flags: [],
    createdAt: "2026-05-09T11:14:00Z",
    auditTrail: [
      {
        ts: "2026-05-09T11:14:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
        note: "Multi-label match: 6.2 (primary), 6.1 (secondary 0.41)",
      },
      {
        ts: "2026-05-09T11:14:00Z",
        actor: "RegMap AI · Citation Validator",
        action: "Citation fidelity check passed",
        note: "Quote verbatim from Decree 53/2022 Art. 26 §2",
      },
    ],
  },
  {
    id: "m-vn53-retain",
    provisionId: "p-vn53-26-3",
    pillarId: 7,
    indicatorId: "7.3",
    evidenceQuote:
      "The minimum period for data storage prescribed in clause 2 of this Article is 24 (twenty-four) months. System logs… must be stored for a minimum of 12 (twelve) months.",
    legalEffect:
      "Sets statutory minimum retention floors: 24 months for user data, 12 months for system logs. Conflicts with data-minimisation principles where the retention purpose has lapsed.",
    confidence: 91,
    risk: "high",
    state: "pending-review",
    createdAt: "2026-05-09T11:14:00Z",
    auditTrail: [
      {
        ts: "2026-05-09T11:14:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
    ],
  },
  {
    id: "m-vn53-gov",
    provisionId: "p-vn53-26-5",
    pillarId: 7,
    indicatorId: "7.5",
    evidenceQuote:
      "The Minister of Public Security shall, on a case-by-case basis, request in writing the foreign enterprise… to store data in Vietnam and to establish a branch or representative office in Vietnam.",
    legalEffect:
      "Grants the Minister of Public Security broad discretionary authority to compel localisation, with limited statutory criteria and no clear judicial-review pathway.",
    confidence: 78,
    risk: "high",
    state: "ai-suggested",
    flags: ["needs-jurisdiction-comparison"],
    createdAt: "2026-05-09T11:14:00Z",
    auditTrail: [
      {
        ts: "2026-05-09T11:14:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
        note: "Cross-jurisdiction comparator flagged divergence from SG, ID, TH benchmarks",
      },
    ],
  },
  {
    id: "m-vn-pdpd-transfer",
    provisionId: "p-vn-pdpd-25",
    pillarId: 6,
    indicatorId: "6.4",
    evidenceQuote:
      "Cross-border transfer of personal data of Vietnamese citizens shall be permitted only where the data controller or data processor has prepared a Transfer Impact Assessment Dossier and has notified the Department of Cybersecurity and High-Tech Crime Prevention and Control.",
    legalEffect:
      "Conditional cross-border transfer regime: requires a Transfer Impact Assessment dossier and notification, but not prior approval — broadly aligned with RDTII 6.4 with procedural overhead.",
    confidence: 88,
    risk: "medium",
    state: "approved",
    createdAt: "2026-05-08T09:02:00Z",
    approvedAt: "2026-05-08T15:41:00Z",
    auditTrail: [
      {
        ts: "2026-05-08T09:02:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-05-08T15:41:00Z",
        actor: "Raphael Lim",
        action: "Approved",
        note: "Confirmed alignment with PDPD Art. 25",
      },
    ],
  },
  {
    id: "m-vn-pdpd-dpo",
    provisionId: "p-vn-pdpd-36",
    pillarId: 7,
    indicatorId: "7.4",
    evidenceQuote:
      "Controllers and processors processing personal data of more than 100,000 data subjects, or sensitive personal data, shall designate a Data Protection Officer and notify the competent authority within 30 days.",
    legalEffect:
      "Mandatory DPO appointment above a defined threshold (100k subjects or any sensitive processing). Aligns with RDTII 7.4 with a clear quantitative trigger.",
    confidence: 96,
    risk: "low",
    state: "approved",
    createdAt: "2026-05-08T09:04:00Z",
    approvedAt: "2026-05-08T15:48:00Z",
    auditTrail: [
      {
        ts: "2026-05-08T09:04:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-05-08T15:48:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-sg-pdpa-transfer",
    provisionId: "p-sg-pdpa-26",
    pillarId: 6,
    indicatorId: "6.4",
    evidenceQuote:
      "An organisation must not transfer any personal data to a country or territory outside Singapore except in accordance with requirements prescribed under this Act to ensure that organisations provide a standard of protection… comparable to the protection under this Act.",
    legalEffect:
      "Transfer Limitation Obligation: outbound personal-data transfers conditional on a comparable standard of protection in the recipient jurisdiction.",
    confidence: 97,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-29T14:12:00Z",
    approvedAt: "2026-04-29T17:30:00Z",
    auditTrail: [
      {
        ts: "2026-04-29T14:12:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-29T17:30:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-sg-pdpa-retain",
    provisionId: "p-sg-pdpa-25",
    pillarId: 7,
    indicatorId: "7.3",
    evidenceQuote:
      "An organisation must cease to retain its documents containing personal data… as soon as it is reasonable to assume that the purpose for which that personal data was collected is no longer being served by retention.",
    legalEffect:
      "Purpose-limited retention with no fixed minimum or maximum: aligns with data-minimisation; satisfies RDTII 7.3.",
    confidence: 95,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-29T14:14:00Z",
    approvedAt: "2026-04-29T17:32:00Z",
    auditTrail: [
      {
        ts: "2026-04-29T14:14:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-29T17:32:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-sg-pdpa-dpo",
    provisionId: "p-sg-pdpa-11",
    pillarId: 7,
    indicatorId: "7.4",
    evidenceQuote:
      "An organisation must designate one or more individuals to be responsible for ensuring that the organisation complies with this Act (the data protection officer).",
    legalEffect:
      "Mandatory DPO appointment for all organisations subject to the PDPA, without a size threshold.",
    confidence: 98,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-29T14:18:00Z",
    approvedAt: "2026-04-29T17:35:00Z",
    auditTrail: [
      {
        ts: "2026-04-29T14:18:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-29T17:35:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-sg-cyber-cii",
    provisionId: "p-sg-cyber-7",
    pillarId: 7,
    indicatorId: "7.2",
    evidenceQuote:
      "The Commissioner may, by notice in writing, designate a computer or computer system as a critical information infrastructure (CII)…",
    legalEffect:
      "Establishes the Commissioner-led CII designation regime: foundational element of a dedicated cybersecurity framework.",
    confidence: 96,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-29T15:01:00Z",
    approvedAt: "2026-04-29T17:42:00Z",
    auditTrail: [
      {
        ts: "2026-04-29T15:01:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-29T17:42:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-id-pdp-transfer",
    provisionId: "p-id-pdp-56",
    pillarId: 6,
    indicatorId: "6.4",
    evidenceQuote:
      "Personal Data Controllers may transfer Personal Data outside the territory… provided that the country of destination… has a level of Personal Data protection that is at least equivalent to that provided for in this Law.",
    legalEffect:
      "Adequacy-style conditional transfer regime, with implementing regulations expected to define equivalence.",
    confidence: 92,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-30T10:22:00Z",
    approvedAt: "2026-04-30T16:05:00Z",
    auditTrail: [
      {
        ts: "2026-04-30T10:22:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-30T16:05:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-id-pdp-dpo",
    provisionId: "p-id-pdp-53",
    pillarId: 7,
    indicatorId: "7.4",
    evidenceQuote:
      "Personal Data Controllers must appoint a Data Protection Officer in the case of: (a) processing for public services; (b) the core activities of the Controller require regular and systematic monitoring of Personal Data on a large scale…",
    legalEffect:
      "Mandatory DPO with three triggering categories. Closely tracks GDPR Art. 37 thresholds.",
    confidence: 95,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-30T10:24:00Z",
    approvedAt: "2026-04-30T16:08:00Z",
    auditTrail: [
      {
        ts: "2026-04-30T10:24:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-30T16:08:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-id-pdp-breach",
    provisionId: "p-id-pdp-46",
    pillarId: 7,
    indicatorId: "7.1",
    evidenceQuote:
      "In the event that there is a failure of Personal Data protection, the Personal Data Controller must notify in writing within 3x24 hours at the latest to the Personal Data Subject and the Authority.",
    legalEffect:
      "72-hour breach notification obligation to both the supervisory authority and affected data subjects.",
    confidence: 96,
    risk: "low",
    state: "approved",
    createdAt: "2026-04-30T10:30:00Z",
    approvedAt: "2026-04-30T16:11:00Z",
    auditTrail: [
      {
        ts: "2026-04-30T10:30:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-30T16:11:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-th-pdpa-transfer",
    provisionId: "p-th-pdpa-28",
    pillarId: 6,
    indicatorId: "6.4",
    evidenceQuote:
      "The Data Controller shall not send or transfer the Personal Data to a foreign country, unless the destination country… has adequate data protection standards…",
    legalEffect:
      "Adequacy-conditional transfers, plus optional supplementary safeguards under Committee rules. Mid-level procedural overhead.",
    confidence: 89,
    risk: "medium",
    state: "pending-review",
    createdAt: "2026-05-07T09:10:00Z",
    auditTrail: [
      {
        ts: "2026-05-07T09:10:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
    ],
  },
  {
    id: "m-th-pdpa-dpo",
    provisionId: "p-th-pdpa-41",
    pillarId: 7,
    indicatorId: "7.4",
    evidenceQuote:
      "The Data Controller and the Data Processor shall designate a Data Protection Officer in cases where the activities… require regular monitoring of the Personal Data or the system, due to having Personal Data on a large scale.",
    legalEffect:
      "Risk-based DPO requirement keyed to scale and regular-monitoring activities.",
    confidence: 93,
    risk: "low",
    state: "approved",
    createdAt: "2026-05-07T09:14:00Z",
    approvedAt: "2026-05-07T14:20:00Z",
    auditTrail: [
      {
        ts: "2026-05-07T09:14:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-05-07T14:20:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
  {
    id: "m-vn24-loc",
    provisionId: "p-vn24-26",
    pillarId: 6,
    indicatorId: "6.2",
    evidenceQuote:
      "Domestic and foreign enterprises providing services on telecommunications networks, the Internet, and value-added services in cyberspace in Vietnam… must store such data in Vietnam for a period of time as stipulated by the Government.",
    legalEffect:
      "Primary statutory basis for the localisation obligation later detailed in Decree 53/2022.",
    confidence: 92,
    risk: "high",
    state: "approved",
    createdAt: "2026-04-25T11:00:00Z",
    approvedAt: "2026-04-25T16:14:00Z",
    auditTrail: [
      {
        ts: "2026-04-25T11:00:00Z",
        actor: "RegMap AI · Mapping Engine",
        action: "AI suggestion generated",
      },
      {
        ts: "2026-04-25T16:14:00Z",
        actor: "Raphael Lim",
        action: "Approved",
      },
    ],
  },
];

// --- Gap analysis: per country, per indicator status ---

export type GapStatus = "compliant" | "partial" | "gap" | "not-addressed";

export type GapEntry = {
  jurisdiction: JurisdictionCode;
  indicatorId: IndicatorId;
  status: GapStatus;
  domesticCitation?: string;
  domesticSummary: string;
  conflict?: string;
  recommendedControls: string[];
};

export const GAPS: GapEntry[] = [
  // ─── Vietnam ───
  {
    jurisdiction: "VN",
    indicatorId: "6.1",
    status: "partial",
    domesticCitation: "Cybersec Law Art. 26; Decree 53 Art. 26",
    domesticSummary:
      "Localised processing obligation may be triggered for foreign service providers found to violate cybersecurity law.",
    conflict:
      "Discretionary localisation triggers create uncertainty for cross-border processing.",
    recommendedControls: [
      "Maintain dual processing capability (in-country + offshore failover)",
      "Document trigger-event monitoring against MoPS designations",
    ],
  },
  {
    jurisdiction: "VN",
    indicatorId: "6.2",
    status: "gap",
    domesticCitation: "Decree 53/2022 Art. 26 §§2–3",
    domesticSummary:
      "Mandatory in-country storage of three categories of user data for 24+ months for covered providers.",
    conflict:
      "Hard localisation departs from RDTII 6.2 baseline of no mandatory localisation.",
    recommendedControls: [
      "Establish a Vietnam representative office and in-country storage tier",
      "Map data inventory to the three Decree-53 categories",
      "Retention schedule reconciling 24-month minimum with global retention policy",
    ],
  },
  {
    jurisdiction: "VN",
    indicatorId: "6.3",
    status: "partial",
    domesticCitation: "Cybersec Law Art. 26; Decree 53 Art. 26 §4",
    domesticSummary:
      "Foreign entities triggering localisation must establish a branch or representative office.",
    recommendedControls: [
      "Pre-approve a Vietnam entity-establishment runbook",
      "Engage local counsel for branch licensing",
    ],
  },
  {
    jurisdiction: "VN",
    indicatorId: "6.4",
    status: "compliant",
    domesticCitation: "PDPD (Decree 13/2023) Art. 25",
    domesticSummary:
      "Cross-border transfer permitted on the basis of a Transfer Impact Assessment Dossier with notification (no prior approval).",
    recommendedControls: [
      "Standing TIA dossier template aligned to PDPD Art. 25",
    ],
  },
  {
    jurisdiction: "VN",
    indicatorId: "6.5",
    status: "not-addressed",
    domesticSummary:
      "No binding international commitment to free cross-border data flows.",
    recommendedControls: [
      "Track CPTPP / DEPA accession discussions for future commitments",
    ],
  },
  {
    jurisdiction: "VN",
    indicatorId: "7.1",
    status: "compliant",
    domesticCitation: "PDPD (Decree 13/2023)",
    domesticSummary:
      "Comprehensive personal-data-protection framework via Decree 13/2023 covering rights, lawful bases, sanctions, and supervisory authority.",
    recommendedControls: [],
  },
  {
    jurisdiction: "VN",
    indicatorId: "7.2",
    status: "compliant",
    domesticCitation: "Cybersecurity Law 2018",
    domesticSummary:
      "Dedicated cybersecurity statute with CII obligations and a competent authority (MoPS).",
    recommendedControls: [],
  },
  {
    jurisdiction: "VN",
    indicatorId: "7.3",
    status: "gap",
    domesticCitation: "Decree 53/2022 Art. 26 §3",
    domesticSummary:
      "Statutory minimum retention of 24 months for user data, 12 months for system logs.",
    conflict:
      "Mandatory retention floors conflict with data-minimisation in scenarios where the purpose has lapsed.",
    recommendedControls: [
      "Carve-out retention schedule for VN-scope data",
      "Annual retention review tied to Decree 53 amendments",
    ],
  },
  {
    jurisdiction: "VN",
    indicatorId: "7.4",
    status: "compliant",
    domesticCitation: "PDPD (Decree 13/2023) Art. 36",
    domesticSummary:
      "Mandatory DPO above 100,000-subject threshold or for sensitive data; 30-day notification.",
    recommendedControls: [],
  },
  {
    jurisdiction: "VN",
    indicatorId: "7.5",
    status: "gap",
    domesticCitation: "Cybersec Law Art. 26 §3; Decree 53 Art. 26 §5",
    domesticSummary:
      "Broad ministerial discretion to compel localisation; limited statutory criteria; unclear judicial-review pathway.",
    conflict:
      "Government-access regime is wide and procedurally light relative to RDTII 7.5 requirements for proportionality and judicial oversight.",
    recommendedControls: [
      "Government-access protocol with documented escalation",
      "Transparency reporting commitments and standing legal hold",
    ],
  },

  // ─── Singapore ───
  {
    jurisdiction: "SG",
    indicatorId: "6.1",
    status: "compliant",
    domesticCitation: "PDPA 2012 (rev. 2020)",
    domesticSummary:
      "No prohibition on cross-border processing or in-country processing requirement.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "6.2",
    status: "compliant",
    domesticCitation: "PDPA 2012",
    domesticSummary: "No mandatory data localisation.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "6.3",
    status: "compliant",
    domesticSummary:
      "No requirement to use only domestic infrastructure or local cloud providers.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "6.4",
    status: "compliant",
    domesticCitation: "PDPA s.26",
    domesticSummary:
      "Transfer Limitation Obligation: comparable standard of protection in recipient jurisdiction.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "6.5",
    status: "compliant",
    domesticSummary:
      "Party to DEPA, USSFTA, RCEP — multiple binding commitments to enable cross-border data flows.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "7.1",
    status: "compliant",
    domesticCitation: "PDPA 2012 (rev. 2020)",
    domesticSummary:
      "Comprehensive framework with PDPC supervisory authority and graduated sanctions.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "7.2",
    status: "compliant",
    domesticCitation: "Cybersecurity Act 2018",
    domesticSummary:
      "Dedicated cybersecurity statute with CII regime and CSA as competent authority.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "7.3",
    status: "compliant",
    domesticCitation: "PDPA s.25",
    domesticSummary:
      "Purpose-limited retention obligation; no excessive minimum retention.",
    recommendedControls: [],
  },
  {
    jurisdiction: "SG",
    indicatorId: "7.4",
    status: "partial",
    domesticCitation: "PDPA s.11(3)",
    domesticSummary:
      "Mandatory DPO; DPIA not statutorily mandated, but PDPC guidance recommends.",
    conflict:
      "DPIA is recommended but not legally required for high-risk processing.",
    recommendedControls: [
      "Internal DPIA standard aligned to PDPC Advisory Guidelines",
    ],
  },
  {
    jurisdiction: "SG",
    indicatorId: "7.5",
    status: "compliant",
    domesticSummary:
      "Government access bounded by statutory powers and judicial oversight; reform in 2023 strengthened transparency.",
    recommendedControls: [],
  },

  // ─── Indonesia ───
  {
    jurisdiction: "ID",
    indicatorId: "6.1",
    status: "compliant",
    domesticCitation: "UU 27/2022",
    domesticSummary: "No general ban on cross-border processing.",
    recommendedControls: [],
  },
  {
    jurisdiction: "ID",
    indicatorId: "6.2",
    status: "partial",
    domesticCitation: "GR 71/2019 (sectoral)",
    domesticSummary:
      "Sectoral localisation for public/strategic electronic system operators (financial, public services).",
    conflict:
      "Sector-specific localisation introduces operational complexity for cloud architecture.",
    recommendedControls: [
      "Identify sectoral scope; engage with OJK/MOCI implementing rules",
    ],
  },
  {
    jurisdiction: "ID",
    indicatorId: "6.3",
    status: "partial",
    domesticSummary:
      "Sectoral infrastructure requirements for public/strategic operators.",
    recommendedControls: ["In-country IaaS partner for in-scope sectors"],
  },
  {
    jurisdiction: "ID",
    indicatorId: "6.4",
    status: "compliant",
    domesticCitation: "UU 27/2022 Art. 56",
    domesticSummary:
      "Adequacy-style transfer permitted where recipient country provides at least equivalent protection.",
    recommendedControls: [],
  },
  {
    jurisdiction: "ID",
    indicatorId: "6.5",
    status: "partial",
    domesticSummary:
      "Party to RCEP (data-flow soft commitments); no DEPA accession.",
    recommendedControls: [],
  },
  {
    jurisdiction: "ID",
    indicatorId: "7.1",
    status: "compliant",
    domesticCitation: "UU 27/2022",
    domesticSummary:
      "Comprehensive PDP framework including 72-hour breach notification.",
    recommendedControls: [],
  },
  {
    jurisdiction: "ID",
    indicatorId: "7.2",
    status: "partial",
    domesticSummary:
      "BSSN regulations; no consolidated statutory cybersecurity act yet.",
    conflict: "Fragmented cybersecurity legal basis.",
    recommendedControls: ["Track Cybersecurity Bill progression"],
  },
  {
    jurisdiction: "ID",
    indicatorId: "7.3",
    status: "compliant",
    domesticCitation: "UU 27/2022 Art. 44",
    domesticSummary: "Purpose-limited retention with deletion duties.",
    recommendedControls: [],
  },
  {
    jurisdiction: "ID",
    indicatorId: "7.4",
    status: "compliant",
    domesticCitation: "UU 27/2022 Art. 53",
    domesticSummary: "Mandatory DPO with three triggering categories.",
    recommendedControls: [],
  },
  {
    jurisdiction: "ID",
    indicatorId: "7.5",
    status: "partial",
    domesticSummary:
      "Lawful-access provisions present but procedural safeguards still developing.",
    recommendedControls: ["Government-access protocol with notice-and-challenge clause"],
  },

  // ─── Thailand ───
  {
    jurisdiction: "TH",
    indicatorId: "6.1",
    status: "compliant",
    domesticCitation: "PDPA B.E. 2562",
    domesticSummary: "No general ban on cross-border processing.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "6.2",
    status: "compliant",
    domesticSummary: "No mandatory localisation.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "6.3",
    status: "compliant",
    domesticSummary:
      "No domestic-infrastructure requirement for general processing.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "6.4",
    status: "partial",
    domesticCitation: "PDPA B.E. 2562 s.28",
    domesticSummary:
      "Adequacy-conditional transfers; supplementary Committee rules add procedural overhead.",
    recommendedControls: [
      "Map adequacy approach against Committee guidance updates",
    ],
  },
  {
    jurisdiction: "TH",
    indicatorId: "6.5",
    status: "partial",
    domesticSummary:
      "Party to RCEP; non-party to DEPA. Soft commitments only.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "7.1",
    status: "compliant",
    domesticCitation: "PDPA B.E. 2562",
    domesticSummary: "Comprehensive PDP framework with PDPC oversight.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "7.2",
    status: "compliant",
    domesticCitation: "Cybersecurity Act B.E. 2562",
    domesticSummary:
      "Dedicated cybersecurity statute with CII regime under NCSA.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "7.3",
    status: "compliant",
    domesticSummary: "Purpose-limited retention with deletion obligations.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "7.4",
    status: "compliant",
    domesticCitation: "PDPA B.E. 2562 s.41",
    domesticSummary: "Mandatory DPO for large-scale or regular-monitoring processing.",
    recommendedControls: [],
  },
  {
    jurisdiction: "TH",
    indicatorId: "7.5",
    status: "partial",
    domesticCitation: "Cybersec Act ss.59–66",
    domesticSummary:
      "Emergency-powers regime grants broad investigatory access; judicial oversight present but limited.",
    recommendedControls: [
      "Government-access protocol referencing emergency-power thresholds",
    ],
  },
];

// Helpers

export const lawById = (id: string) => LAWS.find((l) => l.id === id)!;
export const provisionById = (id: string) =>
  PROVISIONS.find((p) => p.id === id)!;
export const mappingById = (id: string) =>
  MAPPINGS.find((m) => m.id === id)!;
export function gapsByJurisdiction(j: JurisdictionCode) {
  return GAPS.filter((g) => g.jurisdiction === j);
}
