"use client";

import * as React from "react";
import Link from "next/link";
import {
  CloudUpload,
  Globe,
  Link as LinkIcon,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WebNavAgent } from "@/components/web-nav-agent";
import { DocProcessingAgent } from "@/components/doc-processing-agent";
import {
  PipelineStatus,
  type PipelinePath,
} from "@/components/pipeline-status";
import { LAWS, JURISDICTIONS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type Phase = "library" | "crawl" | "process";

export default function SourcesPage() {
  const [phase, setPhase] = React.useState<Phase>("library");
  const [path, setPath] = React.useState<PipelinePath>(null);
  const [crawlStep, setCrawlStep] = React.useState(0);
  const [processStage, setProcessStage] = React.useState(0);

  const startCrawl = () => {
    setPath("url");
    setCrawlStep(0);
    setPhase("crawl");
  };
  const startUpload = () => {
    setPath("upload");
    setProcessStage(0);
    setPhase("process");
  };
  const watchExisting = () => {
    // Watching an in-flight document corresponds to the URL pipeline already past Fetch
    setPath("url");
    setProcessStage(0);
    setPhase("process");
  };
  const reset = () => {
    setPhase("library");
    setPath(null);
    setCrawlStep(0);
    setProcessStage(0);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight">
          Sources &amp; Ingestion
        </h1>
      </div>

      {/* Pipeline status — only shown once a crawl or upload is in flight */}
      {path !== null && (
        <PipelineStatus
          path={path}
          phase={phase}
          crawlStep={crawlStep}
          processStage={processStage}
        />
      )}

      {phase === "library" && (
        <LibraryView
          onCrawl={startCrawl}
          onUpload={startUpload}
          onWatchExisting={watchExisting}
        />
      )}
      {phase === "crawl" && (
        <StepFrame
          onBack={reset}
          continueLabel="Continue to Document Processing"
          onContinue={() => {
            setPhase("process");
            setProcessStage(0);
          }}
          phaseLabel="Stage 1–2 · Web Navigation Agent"
        >
          <WebNavAgent onStepChange={(idx) => setCrawlStep(idx)} />
        </StepFrame>
      )}
      {phase === "process" && (
        <StepFrame
          onBack={reset}
          continueLabel="Continue to Lawyer Review"
          continueHref="/review"
          phaseLabel={
            path === "upload"
              ? "Stages 1–9 · Document Processing Agent"
              : "Stages 3–10 · Document Processing Agent"
          }
        >
          <DocProcessingAgent
            onStageChange={(idx) => setProcessStage(idx)}
          />
        </StepFrame>
      )}
    </div>
  );
}

// ─── Frame around an agent phase ─────────────────────────────────────────

function StepFrame({
  onBack,
  continueLabel,
  onContinue,
  continueHref,
  phaseLabel,
  children,
}: {
  onBack: () => void;
  continueLabel: string;
  onContinue?: () => void;
  continueHref?: string;
  phaseLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onBack}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to library
          </Button>
          <span className="text-[11px] uppercase tracking-[0.18em] text-text-muted">
            {phaseLabel}
          </span>
        </div>
        {continueHref ? (
          <Link href={continueHref}>
            <Button variant="primary" size="sm">
              {continueLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        ) : (
          <Button variant="primary" size="sm" onClick={onContinue}>
            {continueLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── Library view ────────────────────────────────────────────────────────

function LibraryView({
  onCrawl,
  onUpload,
  onWatchExisting,
}: {
  onCrawl: () => void;
  onUpload: () => void;
  onWatchExisting: () => void;
}) {
  return (
    <div className="space-y-5">
      {/* Ingest controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>New ingest</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Manual upload — 9-stage pipeline */}
              <button
                onClick={onUpload}
                className="rounded-lg border border-dashed border-border-strong bg-bg-card p-5 text-center hover:border-map-amber/50 transition-colors group"
              >
                <div className="mx-auto h-10 w-10 rounded-md bg-map-amber-soft text-map-amber grid place-items-center group-hover:scale-105 transition-transform">
                  <CloudUpload className="h-5 w-5" />
                </div>
                <div className="mt-3 text-[13px] font-medium">
                  Upload PDFs, DOCX, or scans
                </div>
                <div className="mt-1 text-[11.5px] text-text-muted">
                  Up to 200MB · OCR runs automatically · ≤5% CER on legacy scans
                </div>
                <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-map-amber font-medium">
                  <Eye className="h-3 w-3" />
                  Pipeline: Upload → OCR → ··· → Graph (9 stages)
                </div>
              </button>

              {/* URL crawl — 10-stage pipeline */}
              <div className="rounded-lg border border-border bg-bg-card p-5 flex flex-col">
                <div className="flex items-center gap-2 text-[12.5px] font-medium">
                  <Globe className="h-4 w-4 text-ai-blue" />
                  Crawl legal portal or gazette
                </div>
                <div className="mt-3 relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-dim" />
                  <input
                    defaultValue="https://vanban.chinhphu.vn/13-2023-ND-CP"
                    className="w-full h-9 rounded-full bg-bg-elevated pl-9 pr-3 text-[12.5px] border border-border outline-none focus:border-ai-blue/50"
                  />
                </div>
                <label className="mt-3 flex items-center gap-2 text-[11.5px] text-text-muted">
                  <input type="checkbox" defaultChecked className="accent-ai-blue" />
                  Honour robots.txt · 1 req/s rate limit
                </label>
                <div className="mt-auto pt-3 flex items-center justify-between">
                  <span className="text-[10.5px] text-text-dim inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    Pipeline: Discover → Fetch → ··· → Graph (10)
                  </span>
                  <Button variant="primary" size="sm" onClick={onCrawl}>
                    Start crawl
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ingestion stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Stat label="Documents in queue" value="1" tone="ai" />
            <Stat label="OCR average accuracy" value="97.4%" tone="green" />
            <Stat label="Pages processed (30d)" value="2,418" tone="neutral" />
            <Stat label="Distinct sources" value={String(LAWS.length)} tone="neutral" />
          </CardContent>
        </Card>
      </div>

      {/* Sources list */}
      <SourceDocuments onWatchExisting={onWatchExisting} />
    </div>
  );
}

// ─── Source documents list with filtering ────────────────────────────────

type SourceFilter = "all" | "attention" | "ready";

function SourceDocuments({ onWatchExisting }: { onWatchExisting: () => void }) {
  const [filter, setFilter] = React.useState<SourceFilter>("all");

  const counts = React.useMemo(() => {
    const attention = LAWS.filter(
      (l) => l.pipeline.inFlight || l.pipeline.stage !== "ready",
    ).length;
    const ready = LAWS.filter(
      (l) => l.pipeline.stage === "ready" && !l.pipeline.inFlight,
    ).length;
    return { all: LAWS.length, attention, ready };
  }, []);

  const filtered = LAWS.filter((l) => {
    if (filter === "attention")
      return l.pipeline.inFlight || l.pipeline.stage !== "ready";
    if (filter === "ready")
      return l.pipeline.stage === "ready" && !l.pipeline.inFlight;
    return true;
  });

  return (
    <Card>
      <CardHeader className="flex items-center justify-between flex-row flex-wrap gap-3">
        <CardTitle>Source documents</CardTitle>
        <div className="flex items-center gap-1">
          <FilterChip
            label="All"
            count={counts.all}
            active={filter === "all"}
            onClick={() => setFilter("all")}
          />
          <FilterChip
            label="Needs attention"
            count={counts.attention}
            tone="amber"
            active={filter === "attention"}
            onClick={() => setFilter("attention")}
          />
          <FilterChip
            label="Ready"
            count={counts.ready}
            tone="green"
            active={filter === "ready"}
            onClick={() => setFilter("ready")}
          />
        </div>
      </CardHeader>
      <CardContent className="px-0">
        {filtered.length === 0 ? (
          <div className="px-5 py-10 text-center text-[12.5px] text-text-muted">
            No documents in this view.
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {filtered.map((l) => {
              const j = JURISDICTIONS.find((x) => x.code === l.jurisdiction)!;
              const inFlight = !!l.pipeline.inFlight;
              const isReady = l.pipeline.stage === "ready" && !inFlight;
              return (
                <li
                  key={l.id}
                  className={cn(
                    "px-5 py-3 transition-colors",
                    inFlight
                      ? "bg-ai-blue-soft/40 hover:bg-ai-blue-soft cursor-pointer"
                      : "hover:bg-bg-card",
                  )}
                  onClick={inFlight ? onWatchExisting : undefined}
                >
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13.5px] font-medium truncate">
                          {l.shortTitle}
                        </span>
                        <span className="text-[11.5px] text-text-muted shrink-0">
                          {j.flag} {j.name}
                        </span>
                      </div>
                      {inFlight && (
                        <div className="mt-1.5 max-w-[420px]">
                          <div className="h-1 rounded-full bg-neutral-grey-soft overflow-hidden">
                            <div
                              className="h-full bg-ai-blue rounded-full transition-[width]"
                              style={{ width: `${l.pipeline.progress}%` }}
                            />
                          </div>
                          <div className="mt-0.5 text-[10.5px] text-ai-blue font-medium">
                            {l.pipeline.progress}% complete
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isReady ? (
                        <Badge variant="green">Ready</Badge>
                      ) : inFlight ? (
                        <Badge variant="ai">
                          <Sparkles className="h-3 w-3" />
                          Processing
                        </Badge>
                      ) : (
                        <Badge variant="neutral">Queued</Badge>
                      )}
                      <a
                        href={l.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] text-ai-blue hover:underline"
                        title="Open the original source document"
                      >
                        Source
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function FilterChip({
  label,
  count,
  active,
  tone,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  tone?: "amber" | "green";
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 h-7 rounded-full text-[11.5px] font-medium transition-colors",
        active
          ? "bg-[#0f172a] text-white"
          : "bg-bg-card text-text-muted hover:bg-neutral-grey-soft hover:text-text",
      )}
    >
      {label}
      <span
        className={cn(
          "inline-flex items-center justify-center min-w-4 px-1 h-4 rounded-full text-[9.5px] font-semibold tabular-nums",
          active
            ? "bg-white/20 text-white"
            : tone === "amber"
              ? "bg-map-amber-soft text-map-amber"
              : tone === "green"
                ? "bg-approved-green-soft text-approved-green"
                : "bg-neutral-grey-soft text-text-muted",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "ai" | "green" | "neutral";
}) {
  const dot = {
    ai: "bg-ai-blue",
    green: "bg-approved-green",
    neutral: "bg-text-dim",
  }[tone];
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[12px] text-text-muted">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        {label}
      </div>
      <div className="text-[13px] font-medium">{value}</div>
    </div>
  );
}
