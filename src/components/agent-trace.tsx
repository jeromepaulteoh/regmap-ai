"use client";

import * as React from "react";
import {
  Brain,
  ChevronDown,
  GitCompare,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  TerminalSquare,
} from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

// Trace data is per-mapping. Realistic AgentTrace as the plan describes
// in §B2: retrieved · considered · committed · rejected · rationale · conflicts.

type Trace = {
  retrieved: { id: string; label: string; similarity: number }[];
  considered: { indicator: string; score: number; status: "committed" | "rejected"; rationale: string }[];
  citationGuardrail: { verdict: "PASS" | "DROP"; detail: string };
  conflicts: { id: string; label: string; type: "harder" | "softer" | "diverges"; note: string }[];
  retrievalLatencyMs: number;
  llmModel: string;
  promptVersion: string;
  rubricVersion: string;
};

const TRACES: Record<string, Trace> = {
  "m-vn53-loc": {
    retrieved: [
      { id: "p-vn24-26", label: "VN Cybersec Law 2018 · Art 26 §3(a)", similarity: 0.92 },
      { id: "p-id-pdp-56", label: "ID PDP Law · Art 56(1)", similarity: 0.71 },
      { id: "p-sg-pdpa-26", label: "SG PDPA · Sec 26(1)", similarity: 0.64 },
      { id: "p-th-pdpa-28", label: "TH PDPA · Sec 28", similarity: 0.58 },
      { id: "p-vn-pdpd-25", label: "VN PDPD · Art 25 §1", similarity: 0.41 },
    ],
    considered: [
      {
        indicator: "6.2",
        score: 0.94,
        status: "committed",
        rationale:
          "Provision lists three categories of data that 'must be stored in Vietnam'. This is a hard storage-location mandate keyed to physical territory — squarely within Indicator 6.2 'Local storage requirements'.",
      },
      {
        indicator: "6.1",
        score: 0.41,
        status: "rejected",
        rationale:
          "Rejected. 6.1 governs prohibition or local-only processing. Decree 53 §2 mandates storage but does not ban offshore processing — only co-location. Keeping as alternative indicator.",
      },
      {
        indicator: "6.3",
        score: 0.18,
        status: "rejected",
        rationale:
          "Rejected. 6.3 covers infrastructure ownership/origin requirements. The cited text is silent on infrastructure provider domicile.",
      },
    ],
    citationGuardrail: {
      verdict: "PASS",
      detail:
        "evidence_quote substring-match @ 99.4% against provision p-vn53-26-2; bbox (96, 412, 528, 461) on page 4 verified.",
    },
    conflicts: [
      {
        id: "p-sg-pdpa-26",
        label: "SG PDPA · Sec 26(1)",
        type: "harder",
        note: "Singapore allows transfer with comparable protection — no localisation. VN imposes a hard mandate.",
      },
      {
        id: "p-id-pdp-56",
        label: "ID PDP Law · Art 56(1)",
        type: "harder",
        note: "Indonesia allows adequacy-based transfer. VN's storage mandate is operationally stricter.",
      },
    ],
    retrievalLatencyMs: 142,
    llmModel: "llama-3.1-70b-instruct@2026-04",
    promptVersion: "analysis_v2",
    rubricVersion: "RDTII-v2.1",
  },
  "m-vn53-retain": {
    retrieved: [
      { id: "p-sg-pdpa-25", label: "SG PDPA · Sec 25", similarity: 0.78 },
      { id: "p-id-pdp-44", label: "ID PDP Law · Art 44", similarity: 0.69 },
      { id: "p-vn-pdpd-36", label: "VN PDPD · Art 36 §2", similarity: 0.42 },
    ],
    considered: [
      {
        indicator: "7.3",
        score: 0.91,
        status: "committed",
        rationale:
          "Sets explicit floor durations (24 / 12 months). Indicator 7.3 captures retention requirements — including over-broad ones.",
      },
      {
        indicator: "7.5",
        score: 0.32,
        status: "rejected",
        rationale:
          "Considered briefly because retention enables government access. Rejected — the provision does not itself govern access scope.",
      },
    ],
    citationGuardrail: {
      verdict: "PASS",
      detail:
        "Quote matched verbatim against provision p-vn53-26-3; bbox (96, 488, 528, 540) on page 4.",
    },
    conflicts: [
      {
        id: "p-sg-pdpa-25",
        label: "SG PDPA · Sec 25",
        type: "diverges",
        note: "SG mandates retention only as long as purpose served; VN imposes a 24-month floor regardless of purpose.",
      },
    ],
    retrievalLatencyMs: 118,
    llmModel: "llama-3.1-70b-instruct@2026-04",
    promptVersion: "analysis_v2",
    rubricVersion: "RDTII-v2.1",
  },
  "m-vn53-gov": {
    retrieved: [
      { id: "p-vn24-26", label: "VN Cybersec Law 2018 · Art 26 §3(a)", similarity: 0.74 },
      { id: "p-th-cyber-59", label: "TH Cybersec Act · ss 59–66", similarity: 0.61 },
      { id: "p-sg-cyber-7", label: "SG Cybersec Act · Sec 7(1)", similarity: 0.39 },
    ],
    considered: [
      {
        indicator: "7.5",
        score: 0.78,
        status: "committed",
        rationale:
          "Provision grants ministerial authority to compel localisation. This is a government-access mechanism: Indicator 7.5.",
      },
      {
        indicator: "6.2",
        score: 0.55,
        status: "rejected",
        rationale:
          "Could be read as a localisation rule, but its operative subject is ministerial discretion — that is a government-access framing, not a baseline storage mandate.",
      },
    ],
    citationGuardrail: {
      verdict: "PASS",
      detail:
        "Quote substring-matched at 100% against p-vn53-26-5; bbox verified on page 5.",
    },
    conflicts: [
      {
        id: "p-sg-cyber-7",
        label: "SG Cybersec Act · Sec 7(1)",
        type: "softer",
        note: "SG designation requires a written notice tied to essential service criteria. VN's Decree 53 §5 has no analogous statutory criteria.",
      },
    ],
    retrievalLatencyMs: 156,
    llmModel: "llama-3.1-70b-instruct@2026-04",
    promptVersion: "analysis_v2",
    rubricVersion: "RDTII-v2.1",
  },
};

const FALLBACK: Trace = {
  retrieved: [],
  considered: [],
  citationGuardrail: { verdict: "PASS", detail: "Verbatim match against source provision." },
  conflicts: [],
  retrievalLatencyMs: 110,
  llmModel: "llama-3.1-70b-instruct@2026-04",
  promptVersion: "analysis_v2",
  rubricVersion: "RDTII-v2.1",
};

function extractPage(detail: string): string | null {
  const m = detail.match(/page\s+(\d+)/i);
  return m ? m[1] : null;
}

export function AgentTrace({ mappingId }: { mappingId: string }) {
  const trace = TRACES[mappingId] ?? FALLBACK;
  const [open, setOpen] = React.useState(true);
  const [showTechnical, setShowTechnical] = React.useState(false);

  const committed = trace.considered.find((c) => c.status === "committed");
  const rejected = trace.considered.filter((c) => c.status === "rejected");
  const page = extractPage(trace.citationGuardrail.detail);

  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-5 py-4 flex items-center gap-3 hover:bg-bg-card transition-colors"
      >
        <div className="h-9 w-9 rounded-md bg-ai-blue-soft border border-ai-blue/30 grid place-items-center text-ai-blue">
          <Brain className="h-4.5 w-4.5" />
        </div>
        <div className="text-left flex-1">
          <CardTitle className="!normal-case !tracking-normal !text-text !text-[14px] !font-semibold">
            Why did the AI suggest this mapping?
          </CardTitle>
          <div className="text-[11px] text-text-muted mt-0.5">
            Reasoning, alternatives considered, and cross-jurisdiction differences.
          </div>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-text-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <CardContent className="border-t border-border/60 pt-5 space-y-5">
          {/* At-a-glance summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <TraceStat
              icon={GitCompare}
              label="Best match"
              value={
                committed
                  ? `${committed.indicator} · ${(committed.score * 100).toFixed(0)}%`
                  : "—"
              }
              detail="AI's chosen indicator"
              tone="ai"
            />
            <TraceStat
              icon={Sparkles}
              label="Alternatives"
              value={`${rejected.length} considered`}
              detail="and rejected"
              tone="amber"
            />
            <TraceStat
              icon={ShieldCheck}
              label="Citation check"
              value={trace.citationGuardrail.verdict === "PASS" ? "Verified" : "Failed"}
              detail="quote matches source"
              tone={trace.citationGuardrail.verdict === "PASS" ? "green" : "red"}
            />
            <TraceStat
              icon={AlertTriangle}
              label="Other jurisdictions"
              value={`${trace.conflicts.length} differ`}
              detail="worth flagging"
              tone={trace.conflicts.length > 0 ? "amber" : "green"}
            />
          </div>

          {/* Why this indicator? */}
          <Section title="Why this indicator?" hint="AI's reasoning + alternatives it ruled out">
            {trace.considered.length === 0 ? (
              <Empty>No classification trace captured.</Empty>
            ) : (
              <ul className="space-y-2">
                {[committed, ...rejected].filter(Boolean).map((c) => (
                  <li
                    key={c!.indicator + c!.status}
                    className={cn(
                      "rounded-lg border p-3",
                      c!.status === "committed"
                        ? "border-approved-green/30 bg-approved-green-soft/40"
                        : "border-border bg-bg-card/60",
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge
                        variant={c!.status === "committed" ? "green" : "neutral"}
                        className="font-mono"
                      >
                        {c!.status === "committed" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        {c!.indicator}
                      </Badge>
                      <span
                        className={cn(
                          "text-[11px]",
                          c!.status === "committed"
                            ? "text-approved-green font-medium"
                            : "text-text-dim",
                        )}
                      >
                        {c!.status === "committed" ? "Chosen" : "Rejected"}
                      </span>
                      <span className="ml-auto font-mono text-[11px] tabular-nums text-text-muted">
                        {(c!.score * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="text-[12px] text-text-muted leading-relaxed">
                      {c!.rationale}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Citation verified */}
          <Section title="Citation verified" hint="We checked that the AI quoted the regulation correctly">
            <div
              className={cn(
                "rounded-lg border p-3",
                trace.citationGuardrail.verdict === "PASS"
                  ? "border-approved-green/30 bg-approved-green-soft/40"
                  : "border-risk-red/30 bg-risk-red-soft/40",
              )}
            >
              <div className="flex items-center gap-2">
                <Badge variant={trace.citationGuardrail.verdict === "PASS" ? "green" : "red"}>
                  {trace.citationGuardrail.verdict === "PASS" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <XCircle className="h-3 w-3" />
                  )}
                  {trace.citationGuardrail.verdict === "PASS" ? "Verified" : "Failed"}
                </Badge>
                <span className="text-[12px] text-text">
                  {trace.citationGuardrail.verdict === "PASS"
                    ? `Quote matches the source text${page ? ` on page ${page}` : ""}.`
                    : "Quote does not match the source — this finding should be rejected."}
                </span>
              </div>
              {showTechnical && (
                <div className="mt-2 font-mono text-[10.5px] text-text-dim leading-relaxed">
                  {trace.citationGuardrail.detail}
                </div>
              )}
            </div>
          </Section>

          {/* Cross-jurisdiction differences */}
          <Section
            title="How other jurisdictions handle this"
            hint="Differences worth noting in your analysis"
          >
            {trace.conflicts.length === 0 ? (
              <Empty>No other jurisdictions diverge on this point.</Empty>
            ) : (
              <ul className="space-y-2">
                {trace.conflicts.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-lg border border-map-amber/30 bg-map-amber-soft/40 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="amber">
                        <GitCompare className="h-3 w-3" />
                        {c.type}
                      </Badge>
                      <span className="font-mono text-[11px] text-text">{c.label}</span>
                    </div>
                    <div className="mt-1.5 text-[12px] text-text-muted leading-relaxed">
                      {c.note}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Technical detail (hidden by default) */}
          {showTechnical && trace.retrieved.length > 0 && (
            <Section
              title="Similar provisions retrieved"
              hint="Vector search results — useful for engineers auditing the AI"
            >
              <ul className="space-y-1.5">
                {trace.retrieved.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-md border border-border bg-bg-card/60"
                  >
                    <div className="font-mono text-[10.5px] text-text-dim">{r.id}</div>
                    <div className="text-[12px] flex-1 truncate">{r.label}</div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-20">
                        <Progress
                          value={r.similarity * 100}
                          tone={r.similarity > 0.7 ? "ai" : "amber"}
                        />
                      </div>
                      <span className="font-mono text-[11px] tabular-nums w-9 text-right">
                        {r.similarity.toFixed(2)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Footer: technical toggle */}
          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            <button
              onClick={() => setShowTechnical((s) => !s)}
              className="inline-flex items-center gap-1.5 text-[11px] text-text-muted hover:text-text transition-colors"
            >
              <TerminalSquare className="h-3 w-3" />
              {showTechnical ? "Hide" : "Show"} technical detail
            </button>
            {showTechnical && (
              <div className="flex items-center gap-3 flex-wrap text-[10.5px] text-text-dim">
                <span>
                  <span className="text-text-dim">model:</span>{" "}
                  <span className="font-mono text-text-muted">{trace.llmModel}</span>
                </span>
                <span>·</span>
                <span>
                  <span className="text-text-dim">prompt:</span>{" "}
                  <span className="font-mono text-text-muted">{trace.promptVersion}</span>
                </span>
                <span>·</span>
                <span>
                  <span className="text-text-dim">rubric:</span>{" "}
                  <span className="font-mono text-text-muted">{trace.rubricVersion}</span>
                </span>
                <span>·</span>
                <span className="font-mono text-text-muted">{trace.retrievalLatencyMs}ms</span>
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline gap-2 mb-2">
        <div className="text-[13px] font-semibold text-text">{title}</div>
        <div className="text-[11px] text-text-muted">{hint}</div>
      </div>
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border bg-bg-card/40 px-3 py-3 text-[11.5px] text-text-muted">
      {children}
    </div>
  );
}

function TraceStat({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  detail: string;
  tone: "ai" | "amber" | "green" | "red";
}) {
  const tones = {
    ai: "text-ai-blue",
    amber: "text-map-amber",
    green: "text-approved-green",
    red: "text-risk-red",
  };
  return (
    <div className="rounded-xl border border-border bg-bg-card/60 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
        <Icon className={cn("h-3 w-3", tones[tone])} />
        {label}
      </div>
      <div className="mt-0.5 text-[14px] font-semibold text-text">{value}</div>
      <div className="text-[10.5px] text-text-dim">{detail}</div>
    </div>
  );
}

