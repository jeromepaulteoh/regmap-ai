"use client";

import * as React from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  ScanLine,
  Layers3,
  Network,
  Tags,
  Braces,
  ShieldCheck,
  CircleDot,
  FileText,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

// Eight Phase-A pipeline stages: A1 already done by Web Nav Agent.
// Doc Processing Agent runs A3–A9 (OCR → graph writer).

type StageKey =
  | "load"
  | "ocr"
  | "structure"
  | "metadata"
  | "embed"
  | "classify"
  | "extract"
  | "guardrail"
  | "graph"
  | "done";

type Stage = {
  key: StageKey;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  detail: string;
  durationMs: number; // base duration at 1x speed
};

const STAGES: Stage[] = [
  {
    key: "load",
    icon: FileText,
    label: "Load document",
    detail: "Pull binary from MinIO · canonicalise · read PDF metadata",
    durationMs: 1200,
  },
  {
    key: "ocr",
    icon: ScanLine,
    label: "OCR · PyMuPDF → Tesseract VIE",
    detail: "Native text density 0.06 → fallback PaddleOCR escalation guarded",
    durationMs: 4400,
  },
  {
    key: "structure",
    icon: Layers3,
    label: "Legal structure segmenter",
    detail: "Civil-law schema · Chapter ▸ Article ▸ Paragraph ▸ Point",
    durationMs: 2200,
  },
  {
    key: "metadata",
    icon: Tags,
    label: "Document metadata tagger",
    detail: "First-2 + last-page LLM call · strict Pydantic schema",
    durationMs: 1600,
  },
  {
    key: "embed",
    icon: Network,
    label: "Embed provisions (bge-m3, 1024d)",
    detail: "76 provisions · multilingual · upsert to pgvector",
    durationMs: 2200,
  },
  {
    key: "classify",
    icon: Tags,
    label: "Taxonomy-driven discovery (3-stage)",
    detail: "Keyword rules → semantic top-3 → LLM commit",
    durationMs: 3200,
  },
  {
    key: "extract",
    icon: Braces,
    label: "Obligation extractor (strict JSON)",
    detail: "Pydantic schema · 2× retry · drop on third failure",
    durationMs: 3000,
  },
  {
    key: "guardrail",
    icon: ShieldCheck,
    label: "Citation fidelity guardrail",
    detail: "Verbatim substring match ≥95% · bbox bounds check",
    durationMs: 1800,
  },
  {
    key: "graph",
    icon: Network,
    label: "Knowledge graph writer",
    detail: "maps_to · belongs_to · cites · amends edges materialised",
    durationMs: 1400,
  },
];

const TOTAL_PROVISIONS = 76;

// Provisions to "discover" during structure pass — for the streaming tree
const STRUCTURE_NODES = [
  { id: "ch1", depth: 0, label: "Chapter I — General Provisions", count: 8 },
  { id: "ch1-art2", depth: 1, label: "Article 2. Definitions", count: 0 },
  { id: "ch1-art3", depth: 1, label: "Article 3. Principles", count: 0 },
  { id: "ch2", depth: 0, label: "Chapter II — Rights & Obligations", count: 21 },
  { id: "ch2-art9", depth: 1, label: "Article 9. Rights of data subjects", count: 0 },
  { id: "ch3", depth: 0, label: "Chapter III — Cross-Border Transfer", count: 12 },
  { id: "ch3-art25", depth: 1, label: "Article 25. Cross-border transfer", count: 0, hot: true },
  { id: "ch3-art25-1", depth: 2, label: "§1 — Transfer Impact Assessment", count: 0, hot: true },
  { id: "ch4", depth: 0, label: "Chapter IV — DPO & Authority", count: 14 },
  { id: "ch4-art36", depth: 1, label: "Article 36. DPO designation", count: 0, hot: true },
  { id: "ch4-art36-2", depth: 2, label: "§2 — 100,000-subject threshold", count: 0, hot: true },
  { id: "ch5", depth: 0, label: "Chapter V — Sanctions", count: 11 },
  { id: "ch6", depth: 0, label: "Chapter VI — Implementation", count: 7 },
  { id: "ch7", depth: 0, label: "Chapter VII — Final Provisions", count: 3 },
];

// Classifier candidates streamed during the classify stage
const CLASSIFICATIONS = [
  {
    provision: "Art 9 §1",
    indicator: "7.1",
    keywordHit: true,
    semantic: 0.81,
    llmCommit: 0.88,
  },
  {
    provision: "Art 25 §1",
    indicator: "6.4",
    keywordHit: true,
    semantic: 0.79,
    llmCommit: 0.87,
  },
  {
    provision: "Art 25 §3",
    indicator: "6.4",
    keywordHit: false,
    semantic: 0.71,
    llmCommit: 0.74,
  },
  {
    provision: "Art 36 §2",
    indicator: "7.4",
    keywordHit: true,
    semantic: 0.92,
    llmCommit: 0.94,
  },
  {
    provision: "Art 41",
    indicator: "7.5",
    keywordHit: false,
    semantic: 0.58,
    llmCommit: 0.62,
  },
  {
    provision: "Art 44",
    indicator: "7.3",
    keywordHit: true,
    semantic: 0.86,
    llmCommit: 0.91,
  },
];

// JSON streaming for the extractor stage — built up token by token
const EXTRACTOR_JSON = `{
  "id": "ob-vn13-25-1",
  "provision_id": "p-vn-pdpd-25",
  "actor": "data_controller",
  "modal": "must",
  "trigger": "cross-border transfer of personal data of Vietnamese citizens",
  "action": "prepare Transfer Impact Assessment Dossier and notify Department of Cybersecurity",
  "threshold": null,
  "exceptions": [],
  "evidence_quote": "Cross-border transfer of personal data of Vietnamese citizens shall be permitted only where the data controller or data processor has prepared a Transfer Impact Assessment Dossier and has notified the Department of Cybersecurity and High-Tech Crime Prevention and Control.",
  "rdtii_indicator": "6.4",
  "alt_indicators": ["6.1"],
  "confidence": 0.87,
  "rationale": "Provision conditions outbound transfers on (a) a documented impact assessment and (b) notification to a sectoral regulator — matches RDTII 6.4 'conditional flow regime' rather than 6.1 'ban / local processing' (no localisation mandate present).",
  "citation_valid": true,
  "model_version": "llama-3.1-70b@2026-04",
  "prompt_version": "obligation_v3",
  "rubric_version": "RDTII-v2.1"
}`;

export function DocProcessingAgent({
  onStageChange,
}: {
  onStageChange?: (stageIdx: number, total: number) => void;
} = {}) {
  const [stageIdx, setStageIdx] = React.useState(0);
  const [stageProgress, setStageProgress] = React.useState(0); // 0..100
  const [running, setRunning] = React.useState(true);
  const [speed, setSpeed] = React.useState<1 | 2 | 4>(2);

  // Publish stage changes upward
  React.useEffect(() => {
    onStageChange?.(stageIdx, STAGES.length);
  }, [stageIdx, onStageChange]);

  // Drive the active stage to 100%, then advance.
  React.useEffect(() => {
    if (!running) return;
    if (stageIdx >= STAGES.length) return;
    const stage = STAGES[stageIdx];
    const tickMs = 60;
    const totalTicks = Math.max(1, Math.floor(stage.durationMs / speed / tickMs));
    let tick = 0;
    setStageProgress(0);
    const id = setInterval(() => {
      tick += 1;
      const pct = Math.min(100, Math.round((tick / totalTicks) * 100));
      setStageProgress(pct);
      if (tick >= totalTicks) {
        clearInterval(id);
        setStageIdx((s) => s + 1);
      }
    }, tickMs);
    return () => clearInterval(id);
  }, [stageIdx, running, speed]);

  const completed = stageIdx >= STAGES.length;
  const activeStage = !completed ? STAGES[stageIdx] : STAGES[STAGES.length - 1];

  // Derived counters that grow as stages progress
  const ocrPagesDone = (() => {
    if (stageIdx > 1) return 44;
    if (stageIdx === 1) return Math.round((stageProgress / 100) * 44);
    return 0;
  })();
  const provisionsDiscovered = (() => {
    if (stageIdx > 2) return TOTAL_PROVISIONS;
    if (stageIdx === 2) return Math.round((stageProgress / 100) * TOTAL_PROVISIONS);
    return 0;
  })();
  const provisionsEmbedded = (() => {
    if (stageIdx > 4) return TOTAL_PROVISIONS;
    if (stageIdx === 4) return Math.round((stageProgress / 100) * TOTAL_PROVISIONS);
    return 0;
  })();
  const classified = (() => {
    if (stageIdx > 5) return CLASSIFICATIONS.length;
    if (stageIdx === 5)
      return Math.min(
        CLASSIFICATIONS.length,
        Math.floor((stageProgress / 100) * (CLASSIFICATIONS.length + 0.5)),
      );
    return 0;
  })();
  const obligationsExtracted = (() => {
    if (stageIdx > 6) return TOTAL_PROVISIONS;
    if (stageIdx === 6) return Math.round((stageProgress / 100) * TOTAL_PROVISIONS);
    return 0;
  })();
  const guardrailDone = (() => {
    if (stageIdx > 7) return TOTAL_PROVISIONS;
    if (stageIdx === 7) return Math.round((stageProgress / 100) * TOTAL_PROVISIONS);
    return 0;
  })();
  const guardrailDropped = stageIdx >= 7 ? 2 : 0;
  const edgesMaterialised = (() => {
    if (stageIdx > 8) return 218;
    if (stageIdx === 8) return Math.round((stageProgress / 100) * 218);
    return 0;
  })();

  // Streaming JSON for extract stage
  const jsonChars =
    stageIdx > 6
      ? EXTRACTOR_JSON.length
      : stageIdx === 6
        ? Math.floor((stageProgress / 100) * EXTRACTOR_JSON.length)
        : 0;
  const jsonStream = EXTRACTOR_JSON.slice(0, jsonChars);

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <div className="px-5 py-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 rounded-lg bg-map-amber-soft border border-map-amber/30 grid place-items-center">
              <Sparkles className="h-4.5 w-4.5 text-map-amber" />
              {!completed && running && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-map-amber pipeline-pulse" />
              )}
            </div>
            <div className="leading-tight">
              <div className="text-[13.5px] font-semibold">
                Document Processing Agent
              </div>
              <div className="text-[11px] text-text-muted">
                ProcessingAgent · OCR → segment → classify → extract → guardrail
              </div>
            </div>
          </div>

          <div className="ml-4 flex items-center gap-2 text-[11.5px]">
            <Badge variant="outline" className="font-mono">
              doc=Decree 13/2023/ND-CP
            </Badge>
            <Badge variant={completed ? "green" : "amber"}>
              <CircleDot className="h-3 w-3" />
              {completed ? "Pipeline complete" : `Stage ${stageIdx + 1}/${STAGES.length}`}
            </Badge>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setRunning((r) => !r)}
              disabled={completed}
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Resume
                </>
              )}
            </Button>
            <div className="flex items-center gap-1 px-2 h-7 rounded-md border border-border text-[11px] text-text-muted">
              <Gauge className="h-3 w-3" />
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s as 1 | 2 | 4)}
                  className={cn(
                    "px-1.5 rounded font-mono",
                    speed === s ? "bg-map-amber/20 text-text" : "hover:text-text",
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setStageIdx(0);
                setStageProgress(0);
                setRunning(true);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-[440px_minmax(0,1fr)] gap-4">
        {/* Left: stage list */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Pipeline stages</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <ol>
              {STAGES.map((s, i) => {
                const Icon = s.icon;
                const status =
                  i < stageIdx
                    ? "done"
                    : i === stageIdx && !completed
                      ? "active"
                      : "upcoming";
                const pct = i < stageIdx ? 100 : i === stageIdx ? stageProgress : 0;
                return (
                  <li
                    key={s.key}
                    className={cn(
                      "px-5 py-3 border-t border-border/40 first:border-t-0",
                      status === "active" && "bg-map-amber/[0.04]",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "shrink-0 h-7 w-7 rounded-md grid place-items-center border",
                          status === "done" &&
                            "bg-approved-green/20 border-approved-green/30 text-approved-green",
                          status === "active" &&
                            "bg-map-amber-soft border-map-amber/40 text-map-amber pipeline-pulse",
                          status === "upcoming" &&
                            "bg-bg-card border-border text-text-dim",
                        )}
                      >
                        {status === "done" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div
                          className={cn(
                            "text-[12.5px] font-medium",
                            status === "upcoming" && "text-text-dim",
                          )}
                        >
                          {s.label}
                        </div>
                        <div className="mt-0.5 text-[11px] text-text-muted leading-relaxed">
                          {s.detail}
                        </div>
                        {(status === "active" || status === "done") && (
                          <div className="mt-2 flex items-center gap-2">
                            <Progress
                              value={pct}
                              tone={status === "done" ? "green" : "amber"}
                              className="flex-1"
                            />
                            <span className="font-mono text-[10.5px] text-text-muted shrink-0 w-9 text-right">
                              {pct}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>

        {/* Right: visual viewport, switches with active stage */}
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Live work view</CardTitle>
            <span className="text-[10.5px] text-text-muted font-mono normal-case tracking-normal">
              {completed ? "complete" : activeStage.label}
            </span>
          </CardHeader>
          <CardContent>
            <Workspace
              stageIdx={stageIdx}
              stageProgress={stageProgress}
              completed={completed}
              ocrPagesDone={ocrPagesDone}
              provisionsDiscovered={provisionsDiscovered}
              provisionsEmbedded={provisionsEmbedded}
              classified={classified}
              obligationsExtracted={obligationsExtracted}
              guardrailDone={guardrailDone}
              guardrailDropped={guardrailDropped}
              edgesMaterialised={edgesMaterialised}
              jsonStream={jsonStream}
            />
          </CardContent>
        </Card>
      </div>

      {/* Bottom counters */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Counter label="Pages OCR'd" value={`${ocrPagesDone}/44`} tone="amber" />
            <Counter
              label="Provisions parsed"
              value={`${provisionsDiscovered}/${TOTAL_PROVISIONS}`}
              tone="ai"
            />
            <Counter
              label="Indicators classified"
              value={String(classified)}
              tone="ai"
            />
            <Counter
              label="Obligations extracted"
              value={String(obligationsExtracted)}
              tone="amber"
            />
            <Counter
              label="Citation guardrail"
              value={`${guardrailDone - guardrailDropped} pass · ${guardrailDropped} drop`}
              tone={guardrailDropped > 0 ? "red" : "green"}
            />
          </div>
          {completed && (
            <div className="mt-4 rounded-lg border border-approved-green/30 bg-approved-green-soft/30 px-4 py-3 flex items-center gap-2 text-[12.5px]">
              <ShieldCheck className="h-4 w-4 text-approved-green" />
              <span>
                <span className="text-approved-green font-medium">Phase A complete.</span>{" "}
                {TOTAL_PROVISIONS - guardrailDropped} obligations passed all checks ·{" "}
                {edgesMaterialised} graph edges written ·{" "}
                <span className="text-text-muted">
                  hallucination rate this run = {((guardrailDropped / TOTAL_PROVISIONS) * 100).toFixed(2)}%
                </span>
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Counter({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "ai" | "amber" | "green" | "red";
}) {
  const dot = {
    ai: "bg-ai-blue",
    amber: "bg-map-amber",
    green: "bg-approved-green",
    red: "bg-risk-red",
  }[tone];
  return (
    <div className="rounded-lg border border-border bg-bg-card/40 px-4 py-3">
      <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
        <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
        {label}
      </div>
      <div className="mt-1 font-mono text-[16px] font-semibold tracking-tight">
        {value}
      </div>
    </div>
  );
}

// ─── Workspace ────────────────────────────────────────────────────────────

function Workspace({
  stageIdx,
  stageProgress,
  completed,
  ocrPagesDone,
  provisionsDiscovered,
  provisionsEmbedded,
  classified,
  obligationsExtracted,
  guardrailDone,
  guardrailDropped,
  edgesMaterialised,
  jsonStream,
}: {
  stageIdx: number;
  stageProgress: number;
  completed: boolean;
  ocrPagesDone: number;
  provisionsDiscovered: number;
  provisionsEmbedded: number;
  classified: number;
  obligationsExtracted: number;
  guardrailDone: number;
  guardrailDropped: number;
  edgesMaterialised: number;
  jsonStream: string;
}) {
  if (stageIdx === 0) return <LoadView />;
  if (stageIdx === 1) return <OcrView pagesDone={ocrPagesDone} pct={stageProgress} />;
  if (stageIdx === 2)
    return <StructureView discovered={provisionsDiscovered} pct={stageProgress} />;
  if (stageIdx === 3) return <MetadataView />;
  if (stageIdx === 4)
    return <EmbedView embedded={provisionsEmbedded} pct={stageProgress} />;
  if (stageIdx === 5) return <ClassifyView classified={classified} />;
  if (stageIdx === 6)
    return <ExtractView extracted={obligationsExtracted} jsonStream={jsonStream} />;
  if (stageIdx === 7)
    return (
      <GuardrailView
        done={guardrailDone}
        dropped={guardrailDropped}
      />
    );
  if (stageIdx === 8 || completed) return <GraphView edges={edgesMaterialised} />;
  return null;
}

function LoadView() {
  return (
    <div className="min-h-[440px] grid place-items-center">
      <div className="flex flex-col items-center text-center">
        <div className="relative h-24 w-20 rounded bg-white shadow-[0_2px_24px_rgba(59,130,246,0.25)] border border-slate-300 grid place-items-center">
          <FileText className="h-10 w-10 text-slate-400" />
          <div className="absolute -inset-1 rounded border-2 border-ai-blue/40 animate-pulse" />
        </div>
        <div className="mt-4 text-[12.5px] font-medium">
          13-2023-ND-CP.pdf · 44 pages · 2.4 MB
        </div>
        <div className="mt-1 text-[11px] text-text-muted">
          Streaming bytes from minio://regmap-raw/vn/13-2023-ND-CP.pdf
        </div>
      </div>
    </div>
  );
}

function OcrView({ pagesDone, pct }: { pagesDone: number; pct: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 min-h-[440px]">
      {/* Mock PDF page with bbox overlays */}
      <div className="relative bg-white text-slate-900 rounded-md border border-slate-300 overflow-hidden p-5 shadow-sm">
        <div className="text-[10px] uppercase tracking-wider text-slate-500">
          page {Math.max(1, pagesDone)} / 44 · vi
        </div>
        <div
          className="font-serif text-[10.5px] leading-relaxed mt-2"
          style={{ fontFamily: "var(--font-plex-serif), serif" }}
        >
          <div className="font-bold text-center text-[12px]">
            CHƯƠNG III — CHUYỂN GIAO DỮ LIỆU CÁ NHÂN RA NƯỚC NGOÀI
          </div>
          <div className="mt-3 font-bold">Điều 25. Chuyển dữ liệu ra nước ngoài</div>
          <div className="mt-2">
            1. Việc chuyển dữ liệu cá nhân của công dân Việt Nam ra nước ngoài chỉ được phép thực hiện khi Bên Kiểm soát dữ liệu hoặc Bên Xử lý dữ liệu đã lập Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân ra nước ngoài và đã thông báo Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao.
          </div>
          <div className="mt-2">
            2. Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân ra nước ngoài bao gồm các nội dung quy định tại Điều 25 này…
          </div>
        </div>

        {/* bbox overlays — appear progressively */}
        {pct > 25 && (
          <Bbox
            top="56%"
            left="6%"
            width="88%"
            height="18%"
            label="text_block"
            tone="ai"
          />
        )}
        {pct > 50 && (
          <Bbox top="36%" left="6%" width="46%" height="6%" label="heading" tone="amber" />
        )}
        {pct > 75 && (
          <Bbox
            top="78%"
            left="6%"
            width="88%"
            height="14%"
            label="text_block"
            tone="ai"
          />
        )}
      </div>

      {/* Live OCR readout */}
      <div className="rounded-md border border-border bg-bg-card/40 p-4 flex flex-col">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          Tesseract VIE → text blocks
        </div>
        <div className="mt-3 font-mono text-[10.5px] leading-relaxed text-text space-y-1">
          <Line muted={pct < 10}>page=1 native_text_density=0.06 → fallback OCR</Line>
          <Line muted={pct < 25}>
            page={Math.max(1, Math.floor(pagesDone / 4))} blocks=12 CER≈1.4%
          </Line>
          <Line muted={pct < 40}>
            page={Math.max(1, Math.floor(pagesDone / 2))} blocks=18 CER≈1.8%
          </Line>
          <Line muted={pct < 60}>
            page={Math.max(1, Math.floor((pagesDone * 3) / 4))} table_detected=true
          </Line>
          <Line muted={pct < 80}>page={Math.max(1, pagesDone - 2)} CER≈2.1%</Line>
          <Line muted={pct < 95}>
            page={Math.max(1, pagesDone)} CER≈2.0% &lt; 5% threshold ✓
          </Line>
        </div>
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between text-[10.5px] text-text-muted">
            <span>Average CER</span>
            <span className="font-mono text-approved-green">1.83%</span>
          </div>
          <Progress value={pct} tone="amber" className="mt-1" />
        </div>
      </div>
    </div>
  );
}

function Line({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <div className={cn(muted ? "opacity-25" : "opacity-100 transition-opacity")}>
      {children}
    </div>
  );
}

function Bbox({
  top,
  left,
  width,
  height,
  label,
  tone,
}: {
  top: string;
  left: string;
  width: string;
  height: string;
  label: string;
  tone: "ai" | "amber";
}) {
  const colors = {
    ai: "border-ai-blue/70 bg-ai-blue/[0.08]",
    amber: "border-map-amber/70 bg-map-amber/[0.08]",
  };
  const labelColors = {
    ai: "bg-ai-blue text-white",
    amber: "bg-map-amber text-white",
  };
  return (
    <div
      className={cn(
        "absolute border-2 border-dashed rounded-sm transition-opacity duration-300",
        colors[tone],
      )}
      style={{ top, left, width, height }}
    >
      <span
        className={cn(
          "absolute -top-2 left-1 px-1 rounded font-mono text-[9px]",
          labelColors[tone],
        )}
      >
        {label}
      </span>
    </div>
  );
}

function StructureView({
  discovered,
  pct,
}: {
  discovered: number;
  pct: number;
}) {
  // How many tree rows to reveal
  const visibleRows = Math.min(
    STRUCTURE_NODES.length,
    Math.ceil((pct / 100) * (STRUCTURE_NODES.length + 1)),
  );
  return (
    <div className="grid grid-cols-2 gap-4 min-h-[440px]">
      <div className="rounded-md border border-border bg-bg-card/40 p-4">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-3">
          Detected hierarchy · civil-law schema
        </div>
        <ul className="space-y-1 font-mono text-[11.5px]">
          {STRUCTURE_NODES.slice(0, visibleRows).map((n) => (
            <li
              key={n.id}
              style={{ paddingLeft: `${n.depth * 18}px` }}
              className={cn(
                "py-0.5",
                n.depth === 0 && "text-text font-semibold",
                n.depth === 1 && "text-text-muted",
                n.depth === 2 && "text-text-dim",
                n.hot && "text-map-amber",
              )}
            >
              {n.depth > 0 && <span className="opacity-40 mr-1">└</span>}
              {n.label}
              {n.count > 0 && (
                <span className="ml-2 text-[10px] text-text-dim">[{n.count} provisions]</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-md border border-border bg-bg-card/40 p-4">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          Segmenter telemetry
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-[11.5px]">
          <Stat k="Chapters" v="7" />
          <Stat k="Articles" v="76" />
          <Stat k="Tables" v="4" />
          <Stat k="Schedules" v="2" />
          <Stat k="Footnotes" v="11" />
          <Stat k="Cross-refs" v="29" />
        </div>
        <div className="mt-4 text-[11px] text-text-muted leading-relaxed">
          Regex-first pass for civil-law numbering (Điều / Khoản / Điểm) → LLM fallback on 3 ambiguous cases.
        </div>
        <div className="mt-3 flex items-center justify-between text-[10.5px] text-text-muted">
          <span>Provisions discovered</span>
          <span className="font-mono text-text">{discovered} / 76</span>
        </div>
        <Progress value={pct} tone="ai" className="mt-1.5" />
      </div>
    </div>
  );
}

function MetadataView() {
  return (
    <div className="min-h-[440px] flex flex-col items-center justify-center gap-4 px-6">
      <div className="w-full max-w-lg rounded-md border border-border bg-bg-card/40 p-5 font-mono text-[11.5px] leading-relaxed">
        <div className="text-[10.5px] uppercase tracking-wider text-text-muted mb-3">
          document_metadata · strict Pydantic schema
        </div>
        <pre className="whitespace-pre-wrap text-text">
{`{
  "title": "Decree No. 13/2023/ND-CP on Personal Data Protection",
  "jurisdiction": "VN",
  "language": "vi",
  "instrument_type": "subsidiary_legislation",
  "version_status": "in_force",
  "enacted_date": "2023-04-17",
  "effective_from": "2023-07-01",
  "expires_on": null,
  "issuing_authority": "Government of Vietnam"
}`}
        </pre>
      </div>
      <div className="text-[11px] text-approved-green flex items-center gap-1.5">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Schema validated · 0 retries needed
      </div>
    </div>
  );
}

function EmbedView({ embedded, pct }: { embedded: number; pct: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 min-h-[440px]">
      <div className="rounded-md border border-border bg-bg-card/40 p-4">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          bge-m3 · 1024-dim · multilingual
        </div>
        <div className="mt-4 grid grid-cols-8 gap-1">
          {Array.from({ length: 64 }).map((_, i) => {
            const filled = i < (embedded / 76) * 64;
            return (
              <div
                key={i}
                className={cn(
                  "h-3 rounded-sm",
                  filled
                    ? "bg-ai-blue"
                    : "bg-neutral-grey-soft",
                )}
                style={{
                  transitionDelay: `${i * 8}ms`,
                  transition: "background-color 0.3s ease",
                }}
              />
            );
          })}
        </div>
        <div className="mt-4 text-[10.5px] text-text-muted">
          <span className="font-mono">{embedded}/76</span> provisions embedded · upserted to pgvector
        </div>
      </div>
      <div className="rounded-md border border-border bg-bg-card/40 p-4 font-mono text-[11px] text-text-muted">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text mb-3 normal-case font-sans tracking-normal">
          Sample vector · provision p-vn-pdpd-25-1
        </div>
        <pre className="text-[10px] leading-relaxed whitespace-pre-wrap">
{`[ 0.0421, -0.0833,  0.1124,  0.0061,  0.0915, -0.0237,
  0.0708, -0.1002,  0.0456,  0.0291, -0.0518,  0.0743,
  0.0124,  0.0865, -0.0934,  0.0027,  0.0412, -0.0166,
  ...  (1024 dim) ...
  0.0089,  0.0751, -0.0632,  0.0403,  0.0118, -0.0226 ]`}
        </pre>
        <div className="mt-3 text-[10.5px] text-text">
          <span className="text-text-muted">l2_norm</span> = 1.000{" "}
          <span className="text-text-muted ml-2">cos(7.4 descriptor)</span>{" "}
          <span className="text-approved-green">= 0.84</span>
        </div>
        <Progress value={pct} tone="ai" className="mt-3" />
      </div>
    </div>
  );
}

function ClassifyView({ classified }: { classified: number }) {
  return (
    <div className="min-h-[440px]">
      <div className="rounded-md border border-border bg-bg-card/40 overflow-hidden">
        <div className="grid grid-cols-[1fr_84px_72px_72px_72px] gap-3 px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-text-muted border-b border-border/40">
          <div>Provision</div>
          <div>Indicator</div>
          <div className="text-right">Keyword</div>
          <div className="text-right">Semantic</div>
          <div className="text-right">LLM commit</div>
        </div>
        <ul className="divide-y divide-border/40">
          {CLASSIFICATIONS.map((c, i) => {
            const visible = i < classified;
            return (
              <li
                key={c.provision}
                className={cn(
                  "grid grid-cols-[1fr_84px_72px_72px_72px] gap-3 px-4 py-2.5 items-center text-[12px] transition-opacity",
                  visible ? "opacity-100" : "opacity-15",
                )}
              >
                <div className="font-mono text-text">{c.provision}</div>
                <div>
                  <Badge variant="ai" className="font-mono">
                    {c.indicator}
                  </Badge>
                </div>
                <div className="text-right font-mono text-[11px]">
                  {c.keywordHit ? (
                    <span className="text-approved-green">hit</span>
                  ) : (
                    <span className="text-text-dim">—</span>
                  )}
                </div>
                <div className="text-right font-mono text-[11px] text-text-muted">
                  {c.semantic.toFixed(2)}
                </div>
                <div className="text-right font-mono text-[11px] font-semibold text-text">
                  {c.llmCommit.toFixed(2)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-3 text-[10.5px] text-text-muted leading-relaxed">
        Three-stage classifier: positive_signals from RDTII descriptors → cosine top-3 against
        indicator embeddings → LLM commits with rationale. Drops below confidence 0.5 unless
        keyword rules force inclusion.
      </div>
    </div>
  );
}

function ExtractView({
  extracted,
  jsonStream,
}: {
  extracted: number;
  jsonStream: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 min-h-[440px]">
      <div className="rounded-md border border-border bg-bg-card/40 p-4">
        <div className="flex items-center justify-between">
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
            obligation_v3 · streaming JSON · llama-3.1-70b
          </div>
          <span className="font-mono text-[10.5px] text-text-muted">
            {extracted}/76 obligations
          </span>
        </div>
        <pre className="mt-3 font-mono text-[10.5px] leading-relaxed whitespace-pre-wrap text-text bg-bg/60 border border-border rounded p-3 max-h-[360px] overflow-auto">
          {jsonStream}
          <span className="inline-block w-1.5 h-3 ml-0.5 bg-ai-blue align-middle pipeline-pulse" />
        </pre>
      </div>
    </div>
  );
}

function GuardrailView({
  done,
  dropped,
}: {
  done: number;
  dropped: number;
}) {
  const ok = done - dropped;
  const sample = [
    {
      ob: "ob-vn13-25-1",
      quote: "Cross-border transfer of personal data of Vietnamese citizens shall be permitted…",
      verdict: "PASS",
      detail: "verbatim @ p.18 §1 · bbox (96, 412, 528, 461)",
    },
    {
      ob: "ob-vn13-36-2",
      quote: "Controllers and processors processing personal data of more than 100,000 data subjects…",
      verdict: "PASS",
      detail: "verbatim @ p.26 §2 · bbox (96, 184, 528, 240)",
    },
    {
      ob: "ob-vn13-44-1",
      quote: "Personal data shall be deleted upon withdrawal of consent…",
      verdict: "DROP",
      detail: "evidence_quote not found in provision text · re-queued with stricter prompt",
    },
  ];
  return (
    <div className="min-h-[440px] grid grid-cols-1 lg:grid-cols-3 gap-3">
      <div className="lg:col-span-2 space-y-2">
        {sample.map((s) => (
          <div
            key={s.ob}
            className={cn(
              "rounded-md border p-3",
              s.verdict === "PASS"
                ? "border-approved-green/30 bg-approved-green-soft/40"
                : "border-risk-red/30 bg-risk-red-soft/40",
            )}
          >
            <div className="flex items-center gap-2">
              <Badge variant={s.verdict === "PASS" ? "green" : "red"}>
                {s.verdict === "PASS" ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <CircleDot className="h-3 w-3" />
                )}
                {s.verdict}
              </Badge>
              <span className="font-mono text-[11px] text-text-muted">{s.ob}</span>
            </div>
            <div className="mt-1.5 text-[12px] italic text-text">“{s.quote}”</div>
            <div className="mt-1 font-mono text-[10.5px] text-text-muted">{s.detail}</div>
          </div>
        ))}
      </div>
      <div className="rounded-md border border-border bg-bg-card/40 p-4">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          Guardrail verdict
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <div className="text-[10.5px] text-text-muted">Pass</div>
            <div className="text-[20px] font-semibold text-approved-green">{ok}</div>
          </div>
          <div>
            <div className="text-[10.5px] text-text-muted">Drop</div>
            <div className="text-[20px] font-semibold text-risk-red">{dropped}</div>
          </div>
        </div>
        <div className="mt-4 text-[11px] text-text-muted leading-relaxed">
          Dropped obligations are re-queued with a stricter prompt template. Two failures in a row
          → permanently excluded from the corpus and logged in <code>extraction_failures</code>.
        </div>
        <div className="mt-3 text-[10.5px] inline-flex items-center gap-1.5 text-approved-green">
          <ShieldCheck className="h-3 w-3" />
          0 hallucinated citations shipped
        </div>
      </div>
    </div>
  );
}

function GraphView({ edges }: { edges: number }) {
  return (
    <div className="min-h-[440px]">
      <div className="rounded-md border border-border bg-bg-card/40 p-4">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          graph_edges · materialised
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-[11.5px]">
          <Stat k="maps_to" v={`${Math.round(edges * 0.42)}`} />
          <Stat k="belongs_to" v={`${Math.round(edges * 0.34)}`} />
          <Stat k="cites" v={`${Math.round(edges * 0.16)}`} />
          <Stat k="amends" v={`${Math.round(edges * 0.04)}`} />
          <Stat k="conflicts_with" v={`${Math.round(edges * 0.04)}`} />
          <Stat k="total" v={`${edges}`} />
        </div>
        <div className="mt-4 font-mono text-[10.5px] text-text-muted leading-relaxed">
          INSERT INTO graph_edges (edge_type, source_node, target_node, weight, metadata) VALUES …<br />
          {edges} rows committed in 38 ms · indexed on (source_node, target_node)
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        <Card className="!bg-ai-blue-soft/30 border-ai-blue/30">
          <CardContent className="pt-4">
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
              Pillar 6
            </div>
            <div className="mt-1 text-[18px] font-semibold">31 maps_to</div>
          </CardContent>
        </Card>
        <Card className="!bg-map-amber-soft/30 border-map-amber/30">
          <CardContent className="pt-4">
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
              Pillar 7
            </div>
            <div className="mt-1 text-[18px] font-semibold">43 maps_to</div>
          </CardContent>
        </Card>
        <Card className="!bg-approved-green-soft/30 border-approved-green/30">
          <CardContent className="pt-4">
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
              Ready for Phase B
            </div>
            <div className="mt-1 text-[18px] font-semibold">74 of 76</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded border border-border/60 bg-bg/40 px-3 py-2">
      <div className="text-[10px] uppercase tracking-[0.14em] text-text-muted">
        {k}
      </div>
      <div className="mt-0.5 font-mono text-[14px] font-semibold">{v}</div>
    </div>
  );
}
