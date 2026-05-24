"use client";

import * as React from "react";
import {
  FileDown,
  FileText,
  FileSpreadsheet,
  Code2,
  Plug,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  GAPS,
  JURISDICTIONS,
  LAWS,
  PROVISIONS,
} from "@/lib/mock-data";
import { INDICATORS } from "@/lib/rdtii";
import { useReviewStore } from "@/components/review-store";
import { formatDate } from "@/lib/utils";

export default function ReportPage() {
  const { mappings } = useReviewStore();
  const approvedCount = mappings.filter((m) => m.state === "approved").length;
  const pendingCount = mappings.filter(
    (m) => m.state === "ai-suggested" || m.state === "pending-review",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight">
            Compliance Report Preview
          </h1>
          <p className="mt-1 text-[13.5px] text-text-muted max-w-2xl">
            All approved mappings, pillar findings, recommended controls and the full audit log compiled into a defensible deliverable.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="primary" size="md">
            <FileDown className="h-4 w-4" />
            PDF
          </Button>
          <Button variant="secondary" size="md">
            <FileText className="h-4 w-4" />
            DOCX
          </Button>
          <Button variant="secondary" size="md">
            <FileSpreadsheet className="h-4 w-4" />
            CSV
          </Button>
          <Button variant="secondary" size="md">
            <Code2 className="h-4 w-4" />
            JSON
          </Button>
          <Button variant="secondary" size="md">
            <Plug className="h-4 w-4" />
            API
          </Button>
        </div>
      </div>

      {/* Report sheet */}
      <div className="bg-white text-gray-900 rounded-2xl shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* cover */}
        <div className="px-12 py-12 bg-gradient-to-br from-[#0a1224] to-[#101e44] text-white relative">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/60">
            RegMap AI · Compliance Report
          </div>
          <div className="mt-3 text-[34px] font-semibold leading-tight tracking-tight">
            ASEAN Digital Trade Audit
          </div>
          <div className="mt-1 text-[14px] text-white/80">
            Cross-jurisdictional mapping against UN RDTII v2.1 — Pillars 6 & 7
          </div>
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-[12px]">
            <CoverBlock label="Jurisdictions" value={String(JURISDICTIONS.length)} sub="SG · VN · ID · TH" />
            <CoverBlock label="Sources" value={String(LAWS.length)} sub={`${PROVISIONS.length} provisions extracted`} />
            <CoverBlock label="Approved mappings" value={String(approvedCount)} sub={`${pendingCount} still in review`} />
            <CoverBlock label="Generated" value={formatDate(new Date())} sub="v2.1.0-rc · Apache 2.0" />
          </div>
          <div className="mt-8 inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/10 text-[12px]">
            <ShieldCheck className="h-3.5 w-3.5" />
            All sections require lawyer sign-off prior to distribution
          </div>
        </div>

        {/* Executive summary */}
        <Section title="Executive summary">
          <p>
            This report consolidates AI-discovered legal evidence and lawyer-approved mappings of {JURISDICTIONS.length} ASEAN jurisdictions against the UN Regional Digital Trade Integration Index (RDTII) v2.1, focusing on Pillar 6 (Cross-Border Data Policies) and Pillar 7 (Domestic Data Protection & Privacy).
          </p>
          <p>
            Across the 40 indicator-jurisdiction pairs, the audit identifies {GAPS.filter((g) => g.status === "gap").length} explicit gaps, {GAPS.filter((g) => g.status === "partial").length} partial alignments, and {GAPS.filter((g) => g.status === "compliant").length} compliant positions. The most material divergences cluster around Vietnam&apos;s data-localisation regime (Decree 53/2022/ND-CP, Art. 26) and government-access provisions, while Singapore presents the strongest baseline alignment.
          </p>
        </Section>

        {/* Evidence map */}
        <Section title="Evidence map">
          <table className="report-table">
            <thead>
              <tr>
                <th>Indicator</th>
                <th>Jurisdiction</th>
                <th>Status</th>
                <th>Domestic citation</th>
                <th>Approved mapping</th>
              </tr>
            </thead>
            <tbody>
              {GAPS.slice(0, 14).map((g) => {
                const j = JURISDICTIONS.find((x) => x.code === g.jurisdiction)!;
                const ind = INDICATORS.find((i) => i.id === g.indicatorId)!;
                const m = mappings.find(
                  (mm) =>
                    mm.indicatorId === g.indicatorId &&
                    mm.state === "approved" &&
                    PROVISIONS.find((p) => p.id === mm.provisionId)?.lawId
                      ?.startsWith(g.jurisdiction.toLowerCase()),
                );
                return (
                  <tr key={`${g.jurisdiction}-${g.indicatorId}`}>
                    <td>
                      <span className="font-mono">{ind.id}</span> · {ind.short}
                    </td>
                    <td>
                      {j.flag} {j.name}
                    </td>
                    <td>
                      <span className={`pill pill-${g.status}`}>{g.status}</span>
                    </td>
                    <td>{g.domesticCitation ?? "—"}</td>
                    <td>{m ? "Yes · lawyer-approved" : "Pending review"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Section>

        {/* Pillar findings */}
        <Section title="Pillar 6 · Cross-Border Data Policies — key findings">
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Vietnam imposes a hard data-localisation regime under Decree 53/2022/ND-CP Art. 26 §2 covering three categories of personal and behavioural user data — a material divergence from the RDTII 6.2 baseline.
            </li>
            <li>
              Singapore, Indonesia and Thailand operate adequacy-style transfer regimes with no general localisation mandate; sectoral exceptions persist in Indonesia&apos;s public-services sector under GR 71/2019.
            </li>
            <li>
              Vietnam&apos;s PDPD (Decree 13/2023, Art. 25) introduces a Transfer Impact Assessment dossier that aligns conditionally with RDTII 6.4.
            </li>
          </ul>
        </Section>

        <Section title="Pillar 7 · Domestic Data Protection — key findings">
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              All four jurisdictions have comprehensive PDP frameworks (RDTII 7.1) and dedicated cybersecurity statutes, except Indonesia where the cybersecurity legal basis remains fragmented.
            </li>
            <li>
              Vietnam&apos;s 24-month statutory minimum retention (Decree 53 Art. 26 §3) creates tension with global data-minimisation policy and warrants a jurisdiction-specific retention schedule.
            </li>
            <li>
              Government-access provisions under Vietnam&apos;s Cybersecurity Law and Thailand&apos;s emergency powers regime warrant a documented government-access protocol with judicial-review escalation.
            </li>
          </ul>
        </Section>

        <Section title="Recommended controls">
          <table className="report-table">
            <thead>
              <tr>
                <th>Control</th>
                <th>Triggering jurisdictions</th>
                <th>RDTII coverage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>In-country storage tier with VN representative office</td>
                <td>🇻🇳 Vietnam</td>
                <td>6.2, 6.3</td>
              </tr>
              <tr>
                <td>Standing Transfer Impact Assessment dossier</td>
                <td>🇻🇳 Vietnam, 🇹🇭 Thailand</td>
                <td>6.4</td>
              </tr>
              <tr>
                <td>Jurisdiction-specific retention schedule</td>
                <td>🇻🇳 Vietnam</td>
                <td>7.3</td>
              </tr>
              <tr>
                <td>Mandatory DPO appointment + 30-day notification</td>
                <td>🇻🇳 🇮🇩 🇸🇬 🇹🇭</td>
                <td>7.4</td>
              </tr>
              <tr>
                <td>Government-access protocol with notice-and-challenge</td>
                <td>🇻🇳 Vietnam, 🇹🇭 Thailand</td>
                <td>7.5</td>
              </tr>
            </tbody>
          </table>
        </Section>

        <Section title="Open legal questions">
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              Scope of Decree 53/2022 Art. 26 §4: what triggering events constitute a &quot;violation of cybersecurity law&quot; sufficient to compel localisation?
            </li>
            <li>
              Equivalence determination under UU 27/2022 Art. 56: which implementing regulation will define an &quot;equivalent level of protection&quot;?
            </li>
            <li>
              Treatment of pre-existing offshore data on entry into force of Vietnam PDPD (Decree 13/2023).
            </li>
          </ol>
        </Section>

        <Section title="Audit log (sample)">
          <table className="report-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Mapping</th>
                <th>Actor</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {mappings
                .flatMap((m) =>
                  m.auditTrail.map((e) => ({ ...e, mappingId: m.id })),
                )
                .sort((a, b) => b.ts.localeCompare(a.ts))
                .slice(0, 8)
                .map((e, i) => (
                  <tr key={i}>
                    <td className="font-mono text-[10.5px]">
                      {new Date(e.ts).toISOString().replace("T", " ").slice(0, 19)}Z
                    </td>
                    <td className="font-mono text-[10.5px]">{e.mappingId}</td>
                    <td>{e.actor}</td>
                    <td>{e.action}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Section>

        <div className="px-12 py-6 bg-gray-50 text-[10.5px] text-gray-500 border-t border-gray-200 flex items-center justify-between">
          <span>
            Generated by RegMap AI · Apache 2.0 · self-hostable. AI outputs are
            not legal advice; lawyer sign-off is required.
          </span>
          <span>Page 1 / 14</span>
        </div>
      </div>

      <style jsx>{`
        :global(.report-table) {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        :global(.report-table thead th) {
          text-align: left;
          padding: 8px 12px;
          background: #f3f4f6;
          font-weight: 600;
          color: #111827;
          border-bottom: 1px solid #e5e7eb;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        :global(.report-table tbody td) {
          padding: 8px 12px;
          border-bottom: 1px solid #f1f5f9;
          color: #1f2937;
          vertical-align: top;
        }
        :global(.pill) {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 10.5px;
          font-weight: 500;
          text-transform: capitalize;
        }
        :global(.pill-compliant) {
          background: #d1fae5;
          color: #065f46;
        }
        :global(.pill-partial) {
          background: #fef3c7;
          color: #92400e;
        }
        :global(.pill-gap) {
          background: #fee2e2;
          color: #991b1b;
        }
        :global(.pill-not-addressed) {
          background: #f1f5f9;
          color: #475569;
        }
      `}</style>
    </div>
  );
}

function CoverBlock({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-[0.16em] text-white/60">
        {label}
      </div>
      <div className="mt-1 text-[20px] font-semibold tracking-tight">{value}</div>
      <div className="text-[11px] text-white/70 mt-0.5">{sub}</div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-12 py-8 border-b border-gray-200 text-[13px] leading-relaxed text-gray-800">
      <h2 className="text-[16px] font-semibold mb-3 tracking-tight text-gray-900 flex items-center gap-2">
        <span className="block w-1 h-5 rounded bg-blue-500" />
        {title}
      </h2>
      <Badge variant="green" className="mb-4 text-[10px]">
        Lawyer-approved
      </Badge>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
