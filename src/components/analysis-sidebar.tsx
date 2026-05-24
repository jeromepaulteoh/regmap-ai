"use client";

import * as React from "react";
import {
  Check,
  X,
  Pencil,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Link2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  type Mapping,
  type RiskLevel,
  type ReviewState,
  provisionById,
  lawById,
} from "@/lib/mock-data";
import { getIndicator } from "@/lib/rdtii";
import { useReviewStore } from "@/components/review-store";
import { AuditTimeline } from "@/components/audit-timeline";
import { cn } from "@/lib/utils";

const RISK_LABEL: Record<RiskLevel, { label: string; variant: "red" | "amber" | "green" | "neutral" }> = {
  critical: { label: "Critical risk", variant: "red" },
  high: { label: "High risk", variant: "red" },
  medium: { label: "Medium risk", variant: "amber" },
  low: { label: "Low risk", variant: "green" },
};

const STATE_BADGE: Record<ReviewState, { label: string; variant: "ai" | "amber" | "green" | "red" | "neutral" }> = {
  "ai-suggested": { label: "AI-suggested", variant: "ai" },
  "pending-review": { label: "Pending", variant: "amber" },
  approved: { label: "Lawyer-approved", variant: "green" },
  rejected: { label: "Rejected", variant: "red" },
  revised: { label: "Lawyer-revised", variant: "neutral" },
};

export function AnalysisSidebar({
  mappingIds,
  onCitationClick,
  onActiveChange,
}: {
  mappingIds: string[];
  onCitationClick: (anchor: string) => void;
  onActiveChange?: (mappingId: string) => void;
}) {
  const { mappings, approve, reject, revise } = useReviewStore();
  const [idx, setIdx] = React.useState(0);

  // Filter to current mappingIds in store
  const visible = mappings.filter((m) => mappingIds.includes(m.id));
  const safeIdx = Math.min(idx, Math.max(0, visible.length - 1));
  const m = visible[safeIdx];

  React.useEffect(() => {
    if (m && onActiveChange) onActiveChange(m.id);
  }, [m, onActiveChange]);

  if (!m) return null;

  const ind = getIndicator(m.indicatorId);
  const prov = provisionById(m.provisionId);
  const law = lawById(prov.lawId);
  const stateBadge = STATE_BADGE[m.state];
  const riskBadge = RISK_LABEL[m.risk];

  return (
    <div className="flex flex-col h-full">
      {/* Queue header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-[11px] text-text-muted">
          <Sparkles className="h-3.5 w-3.5 text-ai-blue" />
          <span className="text-text">
            {safeIdx + 1} of {visible.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={safeIdx === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIdx((i) => Math.min(visible.length - 1, i + 1))}
            disabled={safeIdx === visible.length - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="flex-1 flex flex-col">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={stateBadge.variant}>
              {m.state === "approved" && <Check className="h-3 w-3" />}
              {stateBadge.label}
            </Badge>
            <Badge variant={riskBadge.variant}>
              <AlertCircle className="h-3 w-3" />
              {riskBadge.label}
            </Badge>
          </div>

          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-text-muted">
              Suggested mapping
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-map-amber font-semibold text-[16px]">
                {ind.id}
              </span>
              <span className="text-[14.5px] font-semibold leading-tight">
                {ind.title}
              </span>
            </div>
            <div className="mt-0.5 text-[11.5px] text-text-muted">
              Pillar {ind.pillar} · {ind.pillar === 6 ? "Cross-Border" : "Domestic Data Protection"}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Citation hyperlink */}
          <CitationLink
            label={`${law.shortTitle} · ${prov.article}${
              prov.paragraph ? ` §${prov.paragraph}` : ""
            } · p.${prov.page}`}
            onClick={() => onCitationClick(prov.anchor)}
          />

          {/* Evidence quote */}
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-1.5">
              Evidence quote
            </div>
            <blockquote className="border-l-2 border-ai-blue pl-3 text-[12.5px] text-text-muted leading-relaxed bg-ai-blue-soft/40 rounded-r py-1.5">
              {m.evidenceQuote}
            </blockquote>
          </div>

          {/* Legal effect */}
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-1.5">
              AI-generated legal effect
            </div>
            <div className="text-[12.5px] leading-relaxed text-text">
              {m.legalEffect}
            </div>
          </div>

          {/* Confidence */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
                Confidence
              </div>
              <div className="text-[12.5px] font-semibold">
                {m.confidence}%
              </div>
            </div>
            <Progress
              value={m.confidence}
              tone={m.confidence >= 90 ? "green" : m.confidence >= 75 ? "ai" : "amber"}
            />
            {m.flags && m.flags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.flags.map((f) => (
                  <Badge key={f} variant="amber" className="text-[10px]">
                    <AlertCircle className="h-3 w-3" />
                    {f.replace(/-/g, " ")}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* External law source */}
          <a
            href={law.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-md border border-border bg-bg/50 px-3 py-2 text-[11.5px] text-text-muted hover:border-ai-blue/40 hover:text-text transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" />
              {law.sourceUrl}
            </span>
            <span className="text-[10px] uppercase tracking-wider">
              {law.sourceType.replace("-", " ")}
            </span>
          </a>

          {/* Audit trail */}
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-2">
              Audit trail
            </div>
            <AuditTimeline events={m.auditTrail} />
          </div>
        </CardContent>

        {/* Actions (sticky bottom) */}
        <div
          className={cn(
            "border-t border-border bg-bg-card/50 px-5 py-3 flex items-center gap-2 flex-wrap",
            m.state === "approved" && "opacity-60",
          )}
        >
          {m.state !== "approved" ? (
            <>
              <Button
                variant="approve"
                size="md"
                onClick={() => approve(m.id)}
                className="flex-1 min-w-[110px]"
              >
                <Check className="h-4 w-4" />
                Approve
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={() => reject(m.id)}
              >
                <X className="h-4 w-4" />
                Reject
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => revise(m.id, "Lawyer to revise wording")}
              >
                <Pencil className="h-4 w-4" />
                Revise
              </Button>
              <Button variant="ghost" size="md">
                <MessageSquare className="h-4 w-4" />
                Comment
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2 text-[12.5px] text-approved-green">
              <Check className="h-4 w-4" />
              Lawyer-approved · audit-trail locked
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function CitationLink({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group w-full text-left rounded-md border border-ai-blue/30 bg-ai-blue-soft/60 px-3 py-2 hover:bg-ai-blue-soft hover:border-ai-blue/60 transition-colors flex items-center justify-between"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Link2 className="h-3.5 w-3.5 text-ai-blue shrink-0" />
        <span className="font-mono text-[12px] text-ai-blue truncate">
          {label}
        </span>
      </div>
      <span className="text-[10px] uppercase tracking-wider text-ai-blue/80 group-hover:text-ai-blue ml-2 shrink-0">
        Jump to source →
      </span>
    </button>
  );
}
