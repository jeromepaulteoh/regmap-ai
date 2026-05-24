"use client";

import * as React from "react";
import {
  Search,
  Download,
  ScanLine,
  Layers3,
  Tags,
  Network,
  Sparkles,
  Braces,
  ShieldCheck,
  GitBranch,
  CloudUpload,
  CheckCircle2,
  Globe,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// The actual Phase A pipeline. Branches at the head based on entry point.
//
//   URL  : Discover → Fetch → OCR → Segment → Metadata → Embed → Classify → Extract → Guardrail → Graph
//   FILE :          Upload → OCR → Segment → Metadata → Embed → Classify → Extract → Guardrail → Graph

export type PipelinePath = "url" | "upload" | null;

type PipelineStage = {
  key: string;
  label: string;
  desc: string;
  icon: LucideIcon;
  agent: "web-nav" | "doc-process";
};

const SHARED: PipelineStage[] = [
  { key: "ocr",       label: "OCR",       desc: "PyMuPDF · Tesseract VIE", icon: ScanLine,    agent: "doc-process" },
  { key: "segment",   label: "Segment",   desc: "Civil-law structure tree", icon: Layers3,    agent: "doc-process" },
  { key: "metadata",  label: "Metadata",  desc: "Strict-schema doc tagging", icon: Tags,      agent: "doc-process" },
  { key: "embed",     label: "Embed",     desc: "bge-m3 → pgvector",         icon: Network,   agent: "doc-process" },
  { key: "classify",  label: "Classify",  desc: "Keyword + semantic + LLM",  icon: Sparkles,  agent: "doc-process" },
  { key: "extract",   label: "Extract",   desc: "Obligations · strict JSON", icon: Braces,    agent: "doc-process" },
  { key: "guardrail", label: "Guardrail", desc: "Verbatim + bbox check",     icon: ShieldCheck, agent: "doc-process" },
  { key: "graph",     label: "Graph",     desc: "Materialise edges",         icon: GitBranch, agent: "doc-process" },
];

const URL_PIPELINE: PipelineStage[] = [
  { key: "discover", label: "Discover", desc: "Portal navigation", icon: Search,   agent: "web-nav" },
  { key: "fetch",    label: "Fetch",    desc: "Download · provenance", icon: Download, agent: "web-nav" },
  ...SHARED,
];

const UPLOAD_PIPELINE: PipelineStage[] = [
  { key: "upload", label: "Upload", desc: "Receive binary · sha256", icon: CloudUpload, agent: "doc-process" },
  ...SHARED,
];

// Map agent-internal step indices to a macro pipeline index.
//
// Web Nav Agent has 13 steps (0-12):
//   0..6  → discover  (init, config, robots, navigate, search-form, query, results)
//   7..12 → fetch     (filter, select, fetch, hash, dedup, queue)
// Doc Processing Agent has 9 stages (0-8):
//   0     → load    (treat as start of OCR)
//   1     → ocr
//   2     → segment
//   3     → metadata
//   4     → embed
//   5     → classify
//   6     → extract
//   7     → guardrail
//   8     → graph

function computeActiveIdx({
  path,
  phase,
  crawlStep,
  processStage,
}: {
  path: PipelinePath;
  phase: "library" | "crawl" | "process";
  crawlStep: number;
  processStage: number;
}): number {
  if (!path) return -1;
  const stages = path === "url" ? URL_PIPELINE : UPLOAD_PIPELINE;

  if (phase === "library") return 0; // pipeline armed but not started
  if (phase === "crawl" && path === "url") {
    if (crawlStep <= 6) return 0; // discover
    return 1; // fetch
  }
  if (phase === "process") {
    const head = path === "url" ? 2 : 1; // index where shared stages begin
    // doc stage 0 (load) → folded into OCR (head + 0)
    // doc stage 1 (ocr) → head + 0
    // doc stage 2 (segment) → head + 1
    // ... doc stage 8 (graph) → head + 7
    const sharedIdx = Math.max(0, processStage - 1);
    return Math.min(stages.length - 1, head + sharedIdx);
  }
  return 0;
}

export function PipelineStatus({
  path,
  phase,
  crawlStep,
  processStage,
}: {
  path: PipelinePath;
  phase: "library" | "crawl" | "process";
  crawlStep: number; // 0..12 within Web Nav Agent
  processStage: number; // 0..8 within Doc Processing Agent
}) {
  const stages = path === "url" ? URL_PIPELINE : path === "upload" ? UPLOAD_PIPELINE : null;
  const activeIdx = computeActiveIdx({ path, phase, crawlStep, processStage });
  const completed = stages
    ? phase === "process" && processStage >= 8
    : false;

  return (
    <div className="rounded-xl border border-border bg-bg-elevated/60 backdrop-blur-sm p-4">
      <div className="flex items-baseline gap-3 flex-wrap mb-3">
        <div className="text-[10.5px] uppercase tracking-[0.18em] text-text-muted">
          Phase A pipeline
        </div>
        {!path && (
          <div className="text-[11.5px] text-text-dim">
            Pipeline begins when you start a crawl or upload — entry point determines the
            head stages (Discover · Fetch vs Upload).
          </div>
        )}
        {path && (
          <>
            <PathChip path={path} />
            <span className="text-[11px] text-text-muted">
              {phase === "library" && "Ready to start"}
              {phase === "crawl" && (
                <>
                  Active stage:{" "}
                  <span className="text-ai-blue font-medium">
                    {stages![activeIdx]?.label}
                  </span>
                </>
              )}
              {phase === "process" && !completed && (
                <>
                  Active stage:{" "}
                  <span className="text-map-amber font-medium">
                    {stages![activeIdx]?.label}
                  </span>
                </>
              )}
              {completed && (
                <span className="text-approved-green font-medium">
                  Pipeline complete · ready for lawyer review
                </span>
              )}
            </span>
            <span className="ml-auto text-[10.5px] text-text-dim font-mono">
              {Math.min(activeIdx + (completed ? 1 : 1), stages!.length)}/{stages!.length}
            </span>
          </>
        )}
      </div>

      {!stages ? (
        <UnchosenPaths />
      ) : (
        <div className="flex items-stretch overflow-x-auto -mx-1 px-1">
          {stages.map((s, i) => {
            const status: ChipStatus = completed
              ? "done"
              : i < activeIdx
                ? "done"
                : i === activeIdx
                  ? phase === "library"
                    ? "ready"
                    : "active"
                  : "future";
            return (
              <React.Fragment key={s.key}>
                <Chip stage={s} status={status} />
                {i < stages.length - 1 && (
                  <Connector
                    state={
                      i < activeIdx
                        ? "done"
                        : i === activeIdx && status === "active"
                          ? "active"
                          : "future"
                    }
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}

type ChipStatus = "done" | "active" | "ready" | "future";

function Chip({
  stage,
  status,
}: {
  stage: PipelineStage;
  status: ChipStatus;
}) {
  const Icon = stage.icon;
  return (
    <div
      className={cn(
        "shrink-0 flex flex-col items-stretch min-w-[96px] rounded-lg border px-2.5 py-2 transition-colors",
        status === "done" &&
          "border-approved-green/30 bg-approved-green-soft/30",
        status === "active" &&
          (stage.agent === "web-nav"
            ? "border-ai-blue/40 bg-ai-blue-soft"
            : "border-map-amber/40 bg-map-amber-soft"),
        status === "ready" && "border-border-strong bg-bg-card",
        status === "future" && "border-border bg-bg-card/30",
      )}
    >
      <div className="flex items-center gap-1.5">
        <div
          className={cn(
            "h-5 w-5 rounded grid place-items-center shrink-0",
            status === "done" && "bg-approved-green text-white",
            status === "active" &&
              stage.agent === "web-nav" &&
              "bg-ai-blue text-white pipeline-pulse",
            status === "active" &&
              stage.agent === "doc-process" &&
              "bg-map-amber text-white pipeline-pulse",
            status === "ready" && "bg-bg-card text-text-muted border border-border-strong",
            status === "future" && "bg-bg-card text-text-dim border border-border",
          )}
        >
          {status === "done" ? (
            <CheckCircle2 className="h-3 w-3" />
          ) : (
            <Icon className="h-3 w-3" />
          )}
        </div>
        <div
          className={cn(
            "text-[11.5px] font-semibold leading-tight",
            status === "future" && "text-text-dim",
            status === "active" &&
              stage.agent === "web-nav" &&
              "text-ai-blue",
            status === "active" &&
              stage.agent === "doc-process" &&
              "text-map-amber",
            status === "done" && "text-approved-green",
          )}
        >
          {stage.label}
        </div>
      </div>
      <div className="mt-1 text-[10px] text-text-muted leading-snug">
        {stage.desc}
      </div>
    </div>
  );
}

function Connector({ state }: { state: "done" | "active" | "future" }) {
  return (
    <div className="shrink-0 w-4 self-center">
      <div
        className={cn(
          "h-0.5 rounded-full",
          state === "done" && "bg-approved-green/60",
          state === "active" && "shimmer-bar",
          state === "future" && "bg-neutral-grey-soft",
        )}
      />
    </div>
  );
}

function PathChip({ path }: { path: "url" | "upload" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 h-5 rounded border text-[10.5px] font-medium",
        path === "url"
          ? "border-ai-blue/30 bg-ai-blue-soft text-ai-blue"
          : "border-map-amber/30 bg-map-amber-soft text-map-amber",
      )}
    >
      {path === "url" ? (
        <Globe className="h-3 w-3" />
      ) : (
        <CloudUpload className="h-3 w-3" />
      )}
      {path === "url" ? "URL crawl path" : "Manual upload path"}
    </span>
  );
}

function UnchosenPaths() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11.5px]">
      <div className="rounded-lg border border-dashed border-ai-blue/30 bg-ai-blue-soft/20 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-ai-blue font-semibold">
          <Globe className="h-3.5 w-3.5" />
          URL crawl path
          <span className="ml-auto text-[10px] text-text-muted font-normal">
            10 stages
          </span>
        </div>
        <div className="mt-1 text-text-muted">
          Discover → Fetch → OCR → Segment → Metadata → Embed → Classify → Extract → Guardrail → Graph
        </div>
      </div>
      <div className="rounded-lg border border-dashed border-map-amber/30 bg-map-amber-soft/20 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-map-amber font-semibold">
          <CloudUpload className="h-3.5 w-3.5" />
          Manual upload path
          <span className="ml-auto text-[10px] text-text-muted font-normal">
            9 stages
          </span>
        </div>
        <div className="mt-1 text-text-muted">
          Upload → OCR → Segment → Metadata → Embed → Classify → Extract → Guardrail → Graph
        </div>
      </div>
    </div>
  );
}
