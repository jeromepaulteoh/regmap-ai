"use client";

import * as React from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Lock,
  Globe,
  Search,
  FileSearch,
  ListFilter,
  Download,
  Hash,
  GitBranch,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  CircleDot,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ─── Script: a sequence of agent actions ──────────────────────────────────

type ViewKey =
  | "init"
  | "config"
  | "robots"
  | "portal"
  | "search-form"
  | "search-results"
  | "filter"
  | "detail"
  | "download"
  | "hash"
  | "dedup"
  | "queued";

type Step = {
  key: string;
  ts: string; // wall-clock string for the log
  icon: React.ComponentType<{ className?: string }>;
  category: "nav" | "auth" | "discover" | "fetch" | "verify" | "queue";
  message: string;
  detail?: string;
  view: ViewKey;
};

const SCRIPT: Step[] = [
  {
    key: "init",
    ts: "12:14:23.041",
    icon: Sparkles,
    category: "nav",
    message: "Spawning CrawlerAgent · headless Chromium 1920×1080 · en-US",
    detail: "node-id=crawler-vn-01 · target=vn-decree-13-2023",
    view: "init",
  },
  {
    key: "config",
    ts: "12:14:23.612",
    icon: Globe,
    category: "nav",
    message: "Loaded source config: vanban.chinhphu.vn (gov_portal)",
    detail: "auth_required=false · rate_limit=1 req/s · respect_robots=true",
    view: "config",
  },
  {
    key: "robots",
    ts: "12:14:23.998",
    icon: Lock,
    category: "auth",
    message: "GET /robots.txt → 200 OK · Allow: /portal · Crawl-delay: 1",
    detail: "robots.txt cached · expires in 24h",
    view: "robots",
  },
  {
    key: "navigate",
    ts: "12:14:24.413",
    icon: Globe,
    category: "nav",
    message: "Navigating to https://vanban.chinhphu.vn/portal/page/portal/chinhphu",
    detail: "200 OK · 287 KB · TLSv1.3 · server: nginx/1.24.0",
    view: "portal",
  },
  {
    key: "search-form",
    ts: "12:14:25.802",
    icon: FileSearch,
    category: "discover",
    message: "Locating search interface via DOM heuristics",
    detail: "matched: form#tim-kiem · input[name='keyword'] · select[name='loaivb']",
    view: "search-form",
  },
  {
    key: "query",
    ts: "12:14:26.205",
    icon: Search,
    category: "discover",
    message: "Querying: 'bảo vệ dữ liệu cá nhân' (personal data protection)",
    detail: "POST /portal/search · awaiting response…",
    view: "search-results",
  },
  {
    key: "results",
    ts: "12:14:28.044",
    icon: ListFilter,
    category: "discover",
    message: "47 results returned · paginated · ranking by relevance + recency",
    detail: "page 1/3 · 20 docs visible · cursor recorded for resume",
    view: "search-results",
  },
  {
    key: "filter",
    ts: "12:14:29.117",
    icon: ListFilter,
    category: "discover",
    message: "Applying filters: instrument_type=decree · year≥2022 · status=in_force",
    detail: "44 → 3 candidates · ranked: Decree 13/2023, Decree 53/2022, Decree 64/2022",
    view: "filter",
  },
  {
    key: "select",
    ts: "12:14:30.408",
    icon: ChevronRight,
    category: "discover",
    message: "Selected: Decree 13/2023/ND-CP on Personal Data Protection",
    detail: "URL: /portal/page/portal/chinhphu/13-2023-ND-CP · publ. 2023-04-17",
    view: "detail",
  },
  {
    key: "fetch",
    ts: "12:14:31.620",
    icon: Download,
    category: "fetch",
    message: "Downloading PDF binary · 44 pp · 2.4 MB · vi",
    detail: "Content-Type: application/pdf · streaming to MinIO bucket regmap-raw/",
    view: "download",
  },
  {
    key: "hash",
    ts: "12:14:34.812",
    icon: Hash,
    category: "verify",
    message: "Computing canonical content hash (sha256)",
    detail: "sha256:7f3a c2e1 b9d4 8a05 6f17 e3b2 1d44 8c91 → committed",
    view: "hash",
  },
  {
    key: "dedup",
    ts: "12:14:35.241",
    icon: GitBranch,
    category: "verify",
    message: "Dedup check against documents.content_hash → NEW DOCUMENT",
    detail: "no prior version detected · not an amendment of existing record",
    view: "dedup",
  },
  {
    key: "queue",
    ts: "12:14:35.998",
    icon: ShieldCheck,
    category: "queue",
    message: "Provenance recorded · queued for OCR pipeline",
    detail:
      "authenticity_tag=gov_portal · retrieved_at=2026-05-11T12:14:31Z · next: ocr.process",
    view: "queued",
  },
];

const CATEGORY_TONES: Record<Step["category"], string> = {
  nav: "text-ai-blue",
  auth: "text-map-amber",
  discover: "text-ai-blue",
  fetch: "text-map-amber",
  verify: "text-approved-green",
  queue: "text-approved-green",
};

// ─── Component ───────────────────────────────────────────────────────────

export function WebNavAgent({
  onStepChange,
}: {
  onStepChange?: (stepIdx: number, total: number) => void;
} = {}) {
  const [step, setStep] = React.useState(0);
  const [running, setRunning] = React.useState(true);
  const [speed, setSpeed] = React.useState<1 | 2 | 4>(1);
  const [downloadPct, setDownloadPct] = React.useState(0);

  // Publish step changes upward
  React.useEffect(() => {
    onStepChange?.(step, SCRIPT.length);
  }, [step, onStepChange]);

  // Step advancement
  React.useEffect(() => {
    if (!running) return;
    if (step >= SCRIPT.length - 1) return;
    const interval = 1500 / speed;
    const t = setTimeout(() => setStep((s) => s + 1), interval);
    return () => clearTimeout(t);
  }, [step, running, speed]);

  // Smooth download progress when on the "fetch" step
  React.useEffect(() => {
    if (SCRIPT[step].view !== "download") {
      setDownloadPct(0);
      return;
    }
    setDownloadPct(0);
    const tick = setInterval(
      () => setDownloadPct((p) => (p >= 100 ? 100 : p + 6)),
      90 / speed,
    );
    return () => clearInterval(tick);
  }, [step, speed]);

  const visibleSteps = SCRIPT.slice(0, step + 1);
  const current = SCRIPT[step];
  const completed = step >= SCRIPT.length - 1;

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <Card>
        <div className="px-5 py-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="relative h-9 w-9 rounded-lg bg-ai-blue-soft border border-ai-blue/30 grid place-items-center">
              <Globe className="h-4.5 w-4.5 text-ai-blue" />
              {running && !completed && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-ai-blue pipeline-pulse" />
              )}
            </div>
            <div className="leading-tight">
              <div className="text-[13.5px] font-semibold">
                Web Navigation Agent
              </div>
              <div className="text-[11px] text-text-muted">
                CrawlerAgent · Playwright · vn-decree-13-2023
              </div>
            </div>
          </div>

          <div className="ml-4 flex items-center gap-2 text-[11.5px]">
            <Badge variant={completed ? "green" : "ai"}>
              <CircleDot className="h-3 w-3" />
              {completed ? "Run complete" : "Running"}
            </Badge>
            <Badge variant="outline" className="font-mono">
              step {step + 1}/{SCRIPT.length}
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
                    speed === s ? "bg-ai-blue/20 text-text" : "hover:text-text",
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
                setStep(0);
                setRunning(true);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_440px] gap-4">
        {/* Left: simulated browser viewport */}
        <Card className="overflow-hidden">
          <BrowserChrome step={current} downloadPct={downloadPct} />
        </Card>

        {/* Right: action log */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Agent action log</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0 max-h-[640px] overflow-auto">
            <ol className="divide-y divide-border/40">
              {visibleSteps.map((s, i) => {
                const Icon = s.icon;
                const isCurrent = i === visibleSteps.length - 1 && !completed;
                return (
                  <li
                    key={s.key}
                    className={cn(
                      "px-5 py-3 flex gap-3 transition-colors",
                      isCurrent && "bg-ai-blue/[0.05]",
                    )}
                  >
                    <div
                      className={cn(
                        "shrink-0 h-7 w-7 rounded-md grid place-items-center border",
                        isCurrent
                          ? "border-ai-blue/40 bg-ai-blue-soft pipeline-pulse"
                          : "border-border bg-bg-card",
                        CATEGORY_TONES[s.category],
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono text-[10.5px] text-text-dim">
                          {s.ts}
                        </span>
                        <span
                          className={cn(
                            "text-[10.5px] uppercase tracking-wider",
                            CATEGORY_TONES[s.category],
                          )}
                        >
                          {s.category}
                        </span>
                      </div>
                      <div className="text-[12.5px] text-text leading-snug mt-0.5">
                        {s.message}
                      </div>
                      {s.detail && (
                        <div className="mt-1 font-mono text-[10.5px] text-text-muted leading-relaxed">
                          {s.detail}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>

      {/* Bottom: extracted artifact (final-state preview) */}
      <Card>
        <CardHeader>
          <CardTitle>Captured artifact</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-[12.5px]">
            <Field label="Title">
              Decree No. 13/2023/ND-CP on Personal Data Protection
            </Field>
            <Field label="Jurisdiction">🇻🇳 Vietnam · vi</Field>
            <Field label="Source URL">
              <a
                href="https://vanban.chinhphu.vn/13-2023-ND-CP"
                target="_blank"
                rel="noreferrer"
                className="text-ai-blue hover:underline inline-flex items-center gap-1"
              >
                vanban.chinhphu.vn/13-2023-ND-CP
                <ExternalLink className="h-3 w-3" />
              </a>
            </Field>
            <Field label="Authenticity">
              <span className="inline-flex items-center gap-1 text-approved-green">
                <ShieldCheck className="h-3.5 w-3.5" />
                gov_portal · verified
              </span>
            </Field>
            <Field label="Pages">44</Field>
            <Field label="Size">2.4 MB</Field>
            <Field label="Published">2023-04-17</Field>
            <Field label="Retrieved">2026-05-11 12:14:31Z</Field>
          </div>
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="text-[11px] text-text-muted">
              <span className="text-text-dim uppercase tracking-wider mr-2">
                content_hash
              </span>
              <span className="font-mono text-text">
                sha256:7f3ac2e1b9d48a056f17e3b21d448c91…
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 text-[11.5px] text-text-muted">
              <span>Next stage</span>
              <ArrowRight className="h-3 w-3" />
              <Badge variant="ai">ocr.process</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.14em] text-text-dim">
        {label}
      </div>
      <div className="mt-0.5 text-text">{children}</div>
    </div>
  );
}

// ─── Browser viewport mock ────────────────────────────────────────────────

function BrowserChrome({
  step,
  downloadPct,
}: {
  step: Step;
  downloadPct: number;
}) {
  return (
    <div>
      {/* Browser top bar */}
      <div className="px-3 py-2.5 border-b border-border/60 bg-bg/60 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-risk-red/70" />
          <div className="h-2.5 w-2.5 rounded-full bg-map-amber/70" />
          <div className="h-2.5 w-2.5 rounded-full bg-approved-green/70" />
        </div>
        <div className="flex-1 flex items-center gap-2 px-3 h-7 rounded-md bg-bg-card border border-border text-[11.5px] font-mono text-text-muted overflow-hidden">
          <Lock className="h-3 w-3 text-approved-green shrink-0" />
          <span className="truncate">
            https://vanban.chinhphu.vn/portal/page/portal/chinhphu
          </span>
        </div>
        <Badge variant="outline" className="font-mono text-[10px]">
          headless · vi-VN
        </Badge>
      </div>

      {/* Viewport */}
      <div className="min-h-[480px] bg-[#f7f6f1] text-[#1f2937] relative">
        <Viewport view={step.view} downloadPct={downloadPct} />
      </div>
    </div>
  );
}

function Viewport({
  view,
  downloadPct,
}: {
  view: ViewKey;
  downloadPct: number;
}) {
  if (view === "init") {
    return (
      <div className="h-[480px] grid place-items-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 rounded-full border-[3px] border-ai-blue/20 border-t-ai-blue animate-spin" />
          <div className="mt-3 text-[12px] text-text-muted">
            Booting headless Chromium…
          </div>
        </div>
      </div>
    );
  }

  if (view === "config") {
    return (
      <div className="p-6">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-3">
          source_config
        </div>
        <pre className="bg-white border border-slate-200 rounded-md p-4 font-mono text-[11.5px] leading-relaxed shadow-sm">
{`{
  "id": "vn-vanban",
  "jurisdiction": "VN",
  "url": "https://vanban.chinhphu.vn",
  "source_type": "gov_portal",
  "auth_required": false,
  "crawl_schedule": "0 */6 * * *",
  "rate_limit_qps": 1,
  "respect_robots": true,
  "languages": ["vi"],
  "discovery": {
    "form_id": "#tim-kiem",
    "result_selector": ".search-result-item",
    "filters": ["instrument_type", "year", "status"]
  }
}`}
        </pre>
      </div>
    );
  }

  if (view === "robots") {
    return (
      <div className="p-6">
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-3">
          robots.txt · 200 OK
        </div>
        <pre className="bg-white border border-slate-200 rounded-md p-4 font-mono text-[11.5px] leading-relaxed shadow-sm">
{`User-agent: *
Allow: /portal
Disallow: /admin
Crawl-delay: 1

Sitemap: https://vanban.chinhphu.vn/sitemap.xml`}
        </pre>
        <div className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          /portal is permitted · agent will throttle to 1 req/s
        </div>
      </div>
    );
  }

  if (view === "portal") {
    return (
      <div>
        <div className="bg-[#a01717] text-white px-6 py-3 text-[12px] font-semibold">
          CỔNG THÔNG TIN ĐIỆN TỬ CHÍNH PHỦ — Văn bản pháp luật
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-sm">
            <div className="text-[12.5px] font-semibold mb-2">
              Tìm kiếm văn bản
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11.5px]">
              <input
                placeholder="Từ khoá"
                className="col-span-2 h-8 px-3 border border-slate-300 rounded text-[11.5px]"
                readOnly
              />
              <button className="h-8 bg-[#a01717] text-white rounded font-medium">
                Tìm kiếm
              </button>
            </div>
          </div>
          <div className="text-[11.5px] text-slate-600">
            Văn bản mới nhất · Nghị định · Thông tư · Luật · Quyết định
          </div>
        </div>
      </div>
    );
  }

  if (view === "search-form") {
    return (
      <div>
        <div className="bg-[#a01717] text-white px-6 py-3 text-[12px] font-semibold">
          CỔNG THÔNG TIN ĐIỆN TỬ CHÍNH PHỦ — Văn bản pháp luật
        </div>
        <div className="p-6">
          <div className="bg-white border-2 border-ai-blue rounded-md p-4 shadow-[0_0_0_4px_rgba(59,130,246,0.15)] relative">
            <div className="absolute -top-2 left-3 px-1.5 bg-white text-[9.5px] font-mono uppercase tracking-wider text-ai-blue">
              form#tim-kiem
            </div>
            <div className="text-[12.5px] font-semibold mb-2">
              Tìm kiếm văn bản
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11.5px]">
              <input
                value="bảo vệ dữ liệu cá nhân"
                className="col-span-2 h-8 px-3 border border-ai-blue rounded bg-blue-50 text-[11.5px] font-medium"
                readOnly
              />
              <select className="h-8 border border-ai-blue rounded bg-blue-50 px-2 text-[11px]">
                <option>Nghị định</option>
              </select>
            </div>
            <div className="mt-2 text-[10.5px] text-slate-500 font-mono">
              input[name=&quot;keyword&quot;] · select[name=&quot;loaivb&quot;] · matched in 287ms
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "search-results") {
    const results = [
      {
        title: "Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân",
        date: "17/04/2023",
        type: "Nghị định",
        score: 0.94,
      },
      {
        title: "Nghị định 53/2022/NĐ-CP quy định chi tiết Luật An ninh mạng",
        date: "15/08/2022",
        type: "Nghị định",
        score: 0.81,
      },
      {
        title: "Luật An toàn thông tin mạng số 86/2015/QH13",
        date: "19/11/2015",
        type: "Luật",
        score: 0.62,
      },
      {
        title: "Thông tư 20/2017/TT-BTTTT về an toàn thông tin",
        date: "12/09/2017",
        type: "Thông tư",
        score: 0.41,
      },
      {
        title: "Quyết định 942/QĐ-TTg về Chiến lược quốc gia",
        date: "15/06/2021",
        type: "Quyết định",
        score: 0.38,
      },
    ];
    return (
      <div>
        <div className="bg-[#a01717] text-white px-6 py-3 text-[12px] font-semibold">
          Kết quả tìm kiếm: <span className="font-normal">47 văn bản</span>
        </div>
        <div className="p-6 space-y-2">
          {results.map((r, i) => (
            <div
              key={i}
              className={cn(
                "bg-white border border-slate-200 rounded-md p-3 shadow-sm",
                i === 0 && "border-ai-blue ring-2 ring-ai-blue/20",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-[#a01717] truncate">
                    {r.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    {r.type} · {r.date}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                    relevance
                  </div>
                  <div className="font-mono text-[11.5px] font-semibold text-slate-700">
                    {r.score.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div className="text-[11px] text-slate-500 pt-2">
            Hiển thị 1–5 trong 47 kết quả · trang 1/3
          </div>
        </div>
      </div>
    );
  }

  if (view === "filter") {
    const after = [
      {
        title: "Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân",
        date: "17/04/2023",
        score: 0.94,
        keep: true,
      },
      {
        title: "Nghị định 53/2022/NĐ-CP quy định chi tiết Luật An ninh mạng",
        date: "15/08/2022",
        score: 0.81,
        keep: true,
      },
      {
        title: "Nghị định 64/2022/NĐ-CP",
        date: "21/09/2022",
        score: 0.55,
        keep: true,
      },
    ];
    return (
      <div>
        <div className="bg-[#a01717] text-white px-6 py-3 text-[12px] font-semibold">
          Đã lọc: 3/47 · instrument_type=decree · year≥2022
        </div>
        <div className="p-6 space-y-2">
          {after.map((r, i) => (
            <div
              key={i}
              className={cn(
                "bg-white border rounded-md p-3 shadow-sm flex items-start justify-between gap-3",
                i === 0
                  ? "border-ai-blue ring-2 ring-ai-blue/30"
                  : "border-slate-200",
              )}
            >
              <div>
                <div className="text-[12.5px] font-semibold text-[#a01717]">
                  {r.title}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Decree · {r.date}
                </div>
              </div>
              <div className="font-mono text-[11.5px] font-semibold text-slate-700">
                {r.score.toFixed(2)}
              </div>
            </div>
          ))}
          <div className="mt-3 text-[11.5px] inline-flex items-center gap-1.5 text-emerald-700 font-medium">
            <ChevronRight className="h-3.5 w-3.5" />
            Selected for fetch: Decree 13/2023/ND-CP
          </div>
        </div>
      </div>
    );
  }

  if (view === "detail") {
    return (
      <div>
        <div className="bg-[#a01717] text-white px-6 py-3 text-[12px] font-semibold">
          Nghị định 13/2023/NĐ-CP
        </div>
        <div className="p-6 space-y-3">
          <div className="bg-white border border-slate-200 rounded-md p-4 shadow-sm">
            <div className="text-[13px] font-semibold text-slate-900">
              Nghị định số 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11.5px] text-slate-700">
              <div>
                <span className="text-slate-500">Loại văn bản:</span> Nghị định
              </div>
              <div>
                <span className="text-slate-500">Cơ quan ban hành:</span> Chính phủ
              </div>
              <div>
                <span className="text-slate-500">Ngày ban hành:</span> 17/04/2023
              </div>
              <div>
                <span className="text-slate-500">Hiệu lực:</span> 01/07/2023
              </div>
              <div>
                <span className="text-slate-500">Tình trạng:</span>{" "}
                <span className="text-emerald-700 font-medium">Còn hiệu lực</span>
              </div>
              <div>
                <span className="text-slate-500">Số trang:</span> 44
              </div>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-[11.5px] flex items-center gap-2 font-mono">
            <Download className="h-3.5 w-3.5 text-ai-blue" />
            <span className="text-slate-700">
              GET /portal/files/13-2023-ND-CP.pdf · application/pdf · 2.4 MB
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (view === "download") {
    return (
      <div className="p-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm max-w-xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-blue-50 grid place-items-center">
              <Download className="h-5 w-5 text-ai-blue" />
            </div>
            <div className="flex-1">
              <div className="text-[12.5px] font-semibold text-slate-900">
                13-2023-ND-CP.pdf
              </div>
              <div className="text-[11px] text-slate-500">
                application/pdf · 2.4 MB · 44 pp
              </div>
            </div>
            <div className="font-mono text-[12px] font-semibold text-ai-blue">
              {downloadPct}%
            </div>
          </div>
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-ai-blue to-blue-400 transition-[width] duration-100"
              style={{ width: `${downloadPct}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-[10.5px] text-slate-500 font-mono">
            <div>→ minio://regmap-raw/vn/13-2023-ND-CP.pdf</div>
            <div className="text-right">throttled · 1 req/s · ~1.6 MB/s</div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "hash" || view === "dedup" || view === "queued") {
    return (
      <div className="p-6 space-y-3">
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-sm">
          <div className="text-[10.5px] uppercase tracking-wider text-slate-500">
            Provenance ledger
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1 font-mono text-[11.5px] text-slate-700">
            <Row k="document_id" v="d-vn-13-2023-ndcp" />
            <Row k="jurisdiction" v="VN" />
            <Row k="source_url" v="vanban.chinhphu.vn/13-2023-ND-CP" />
            <Row k="retrieved_at" v="2026-05-11T12:14:31Z" />
            <Row k="content_hash" v="sha256:7f3ac2e1b9d48a05…" />
            <Row k="content_length" v="2 462 824 bytes" />
            <Row k="storage_path" v="minio://regmap-raw/vn/13-2023-ND-CP.pdf" />
            <Row k="authenticity_tag" v="gov_portal" highlight="ok" />
            {view !== "hash" && (
              <Row k="dedup_status" v="NEW DOCUMENT" highlight="ok" />
            )}
            {view === "queued" && (
              <Row k="next_stage" v="ocr.process" highlight="queue" />
            )}
          </div>
        </div>
        {view === "queued" && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-md p-3 text-[12px] text-emerald-800 font-medium flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            Phase A · stage 1/8 complete · handoff to OCR pipeline
          </div>
        )}
      </div>
    );
  }

  return null;
}

function Row({
  k,
  v,
  highlight,
}: {
  k: string;
  v: string;
  highlight?: "ok" | "queue";
}) {
  return (
    <div className="flex gap-3">
      <div className="w-[140px] shrink-0 text-slate-500">{k}</div>
      <div
        className={cn(
          "flex-1",
          highlight === "ok" && "text-emerald-700 font-medium",
          highlight === "queue" && "text-ai-blue font-medium",
        )}
      >
        {v}
      </div>
    </div>
  );
}
