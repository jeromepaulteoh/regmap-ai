"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ScrollText,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Clock,
  Inbox,
  AlertCircle,
  ScaleIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReviewStore } from "@/components/review-store";
import {
  GAPS,
  JURISDICTIONS,
  provisionById,
  lawById,
  type RiskLevel,
} from "@/lib/mock-data";
import { getIndicator } from "@/lib/rdtii";
import { cn } from "@/lib/utils";

const RISK_TONE: Record<RiskLevel, "red" | "amber" | "green" | "neutral"> = {
  critical: "red",
  high: "red",
  medium: "amber",
  low: "green",
};

export default function MyQueue() {
  const { mappings } = useReviewStore();

  const pending = mappings
    .filter(
      (m) => m.state === "pending-review" || m.state === "ai-suggested",
    )
    // sort by risk first, then confidence ascending (lower confidence = needs more review)
    .sort((a, b) => {
      const r = riskRank(b.risk) - riskRank(a.risk);
      return r !== 0 ? r : a.confidence - b.confidence;
    });

  const recentlyApproved = mappings
    .filter((m) => m.state === "approved")
    .sort((a, b) => (b.approvedAt ?? "").localeCompare(a.approvedAt ?? ""))
    .slice(0, 4);

  const gapByCountry = JURISDICTIONS.map((j) => ({
    code: j.code,
    flag: j.flag,
    name: j.name,
    gaps: GAPS.filter((g) => g.jurisdiction === j.code && g.status === "gap").length,
    partial: GAPS.filter((g) => g.jurisdiction === j.code && g.status === "partial").length,
  })).sort((a, b) => b.gaps - a.gaps);

  const totalGaps = GAPS.filter((g) => g.status === "gap").length;
  const totalApproved = mappings.filter((m) => m.state === "approved").length;
  const nextPending = pending[0];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-2xl border border-border bg-bg-card p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-60 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 88% 8%, rgba(244,196,213,0.35), transparent 45%), radial-gradient(circle at 6% 95%, rgba(196,222,205,0.25), transparent 55%)",
          }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-text-muted">
              <Inbox className="h-3 w-3" />
              <span>Welcome back, Raphael</span>
            </div>
            <h1 className="mt-2 text-[32px] font-semibold tracking-tight leading-tight">
              {pending.length > 0 ? (
                <>
                  <span>{pending.length}</span> finding
                  {pending.length === 1 ? "" : "s"} need your verification
                </>
              ) : (
                <>All findings reviewed</>
              )}
            </h1>
            <p className="mt-2 text-[13.5px] text-text-muted max-w-2xl">
              {pending.length > 0
                ? "Sorted by risk, then by confidence. The lowest-confidence high-risk finding is the most important to verify first."
                : "Generate the compliance report or open Gap Analysis to check what's still partially aligned."}
            </p>
          </div>
          {nextPending ? (
            <Link href="/review">
              <Button variant="primary" size="lg">
                <ScrollText className="h-4 w-4" />
                Open next: {getIndicator(nextPending.indicatorId).id}{" "}
                {getIndicator(nextPending.indicatorId).short}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <Link href="/report">
              <Button variant="primary" size="lg">
                Generate compliance report
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>

        {/* Inline summary */}
        <div className="relative mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <SummaryTile
            icon={Clock}
            label="Pending review"
            value={pending.length}
            tone={pending.length > 0 ? "amber" : "green"}
            href="/review"
          />
          <SummaryTile
            icon={CheckCircle2}
            label="Approved"
            value={totalApproved}
            tone="green"
            href="/review"
          />
          <SummaryTile
            icon={AlertTriangle}
            label="Open gaps · all jurisdictions"
            value={totalGaps}
            tone={totalGaps > 0 ? "red" : "green"}
            href="/gaps"
          />
          <SummaryTile
            icon={Sparkles}
            label="In ingestion pipeline"
            value={1}
            tone="ai"
            href="/sources"
          />
        </div>
      </div>

      {/* Two columns: queue + recent + gap focus */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4">
        {/* Pending queue */}
        <Card>
          <CardHeader className="flex items-center justify-between flex-row">
            <div>
              <CardTitle>Awaiting your review</CardTitle>
              <div className="mt-1 text-[11.5px] text-text-muted">
                {pending.length} finding{pending.length === 1 ? "" : "s"} · sorted by risk · click to verify
              </div>
            </div>
            <Link href="/review">
              <Button variant="secondary" size="sm">
                Open queue
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="px-0">
            {pending.length === 0 ? (
              <div className="px-5 py-10 text-center text-[12.5px] text-text-muted">
                <CheckCircle2 className="h-6 w-6 text-approved-green mx-auto mb-2" />
                Queue is empty. Every AI suggestion has been verified.
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {pending.map((m) => {
                  const ind = getIndicator(m.indicatorId);
                  const prov = provisionById(m.provisionId);
                  const law = lawById(prov.lawId);
                  return (
                    <li key={m.id}>
                      <Link
                        href="/review"
                        className="block px-5 py-3.5 hover:bg-bg-card transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <Badge
                            variant={RISK_TONE[m.risk]}
                            className="font-mono shrink-0"
                          >
                            <AlertCircle className="h-3 w-3" />
                            {ind.id}
                          </Badge>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12.5px] font-medium leading-snug">
                              {ind.title} ·{" "}
                              <span className="text-text-muted font-normal">
                                {law.shortTitle} · {prov.article}
                                {prov.paragraph ? ` §${prov.paragraph}` : ""}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11.5px] text-text-muted line-clamp-1">
                              {m.legalEffect}
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="text-[10px] uppercase tracking-wider text-text-dim">
                              confidence
                            </div>
                            <div
                              className={cn(
                                "font-mono text-[12.5px] font-semibold",
                                m.confidence >= 90 && "text-approved-green",
                                m.confidence >= 75 && m.confidence < 90 && "text-ai-blue",
                                m.confidence < 75 && "text-map-amber",
                              )}
                            >
                              {m.confidence}%
                            </div>
                          </div>
                          <Badge
                            variant={
                              m.state === "ai-suggested" ? "ai" : "amber"
                            }
                            className="shrink-0"
                          >
                            {m.state === "ai-suggested" ? "AI" : "Pending"}
                          </Badge>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Right column: recent + gap focus */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recently approved</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              {recentlyApproved.length === 0 ? (
                <div className="px-5 pb-5 text-[11.5px] text-text-muted">
                  Nothing approved yet.
                </div>
              ) : (
                <ul className="divide-y divide-border/60">
                  {recentlyApproved.map((m) => {
                    const ind = getIndicator(m.indicatorId);
                    const prov = provisionById(m.provisionId);
                    const law = lawById(prov.lawId);
                    return (
                      <li key={m.id} className="px-5 py-2.5 text-[11.5px]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-3 w-3 text-approved-green shrink-0" />
                          <span className="font-mono text-text-muted">
                            {ind.id}
                          </span>
                          <span className="truncate text-text">{law.shortTitle}</span>
                        </div>
                        <div className="mt-0.5 text-[10.5px] text-text-dim ml-5">
                          {prov.article}
                          {prov.paragraph ? ` §${prov.paragraph}` : ""}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between flex-row">
              <CardTitle>Gap focus</CardTitle>
              <Link href="/gaps">
                <Button variant="ghost" size="sm">
                  <ScaleIcon className="h-3.5 w-3.5" />
                  Open
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {gapByCountry.map((c) => (
                <Link
                  key={c.code}
                  href="/gaps"
                  className="flex items-center justify-between rounded-xl border border-border bg-bg-card px-3 py-2 hover:bg-bg-elevated hover:border-border-strong transition-colors"
                >
                  <div className="text-[12px]">
                    <span>{c.flag}</span>{" "}
                    <span className="font-medium">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.gaps > 0 && (
                      <Badge variant="red" className="text-[10px]">
                        {c.gaps} gap{c.gaps === 1 ? "" : "s"}
                      </Badge>
                    )}
                    {c.partial > 0 && (
                      <Badge variant="amber" className="text-[10px]">
                        {c.partial} partial
                      </Badge>
                    )}
                    {c.gaps === 0 && c.partial === 0 && (
                      <Badge variant="green" className="text-[10px]">
                        clear
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function riskRank(r: RiskLevel) {
  return { critical: 4, high: 3, medium: 2, low: 1 }[r];
}

function SummaryTile({
  icon: Icon,
  label,
  value,
  tone,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone: "ai" | "amber" | "green" | "red";
  href: string;
}) {
  const tones = {
    ai: "text-ai-blue bg-ai-blue-soft",
    amber: "text-map-amber bg-map-amber-soft",
    green: "text-approved-green bg-approved-green-soft",
    red: "text-risk-red bg-risk-red-soft",
  };
  return (
    <Link
      href={href}
      className={cn(
        "rounded-xl px-4 py-3 transition-transform hover:scale-[1.01]",
        tones[tone],
      )}
    >
      <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em]">
        <Icon className="h-3 w-3" />
        <span className="text-text-muted">{label}</span>
      </div>
      <div className="mt-1 text-[22px] font-semibold tabular-nums">{value}</div>
    </Link>
  );
}
