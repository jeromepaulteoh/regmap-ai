"use client";

import * as React from "react";
import {
  Globe,
  Lock,
  Star,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Sparkles,
  Puzzle,
  X,
  Link2,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Download,
  ShieldCheck,
  MousePointerClick,
  Bot,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Finding = {
  id: string;
  highlightId: string;
  indicator: string;
  indicatorTitle: string;
  pillar: string;
  confidence: number;
  quote: string;
  effect: string;
  risk: "high" | "medium" | "low";
};

const FINDINGS: Finding[] = [
  {
    id: "f1",
    highlightId: "h1",
    indicator: "6.2",
    indicatorTitle: "Local storage requirements",
    pillar: "Pillar 6 · Cross-Border",
    confidence: 94,
    quote:
      "Data required to be stored in Vietnam includes: (a) personal data of service users in Vietnam; (b) data created by service users in Vietnam…",
    effect:
      "Hard data-localisation mandate keyed to physical territory. Squarely within RDTII 6.2.",
    risk: "high",
  },
  {
    id: "f2",
    highlightId: "h2",
    indicator: "6.4",
    indicatorTitle: "Cross-border transfer conditions",
    pillar: "Pillar 6 · Cross-Border",
    confidence: 86,
    quote:
      "Foreign enterprises… are required to store data prescribed in clause 2 of this Article in Vietnam and establish a branch or representative office in Vietnam.",
    effect:
      "Conditional transfer regime tied to in-country presence. Partial alignment with RDTII 6.4.",
    risk: "medium",
  },
  {
    id: "f3",
    highlightId: "h3",
    indicator: "7.3",
    indicatorTitle: "Retention period limits",
    pillar: "Pillar 7 · Domestic Data Protection",
    confidence: 78,
    quote:
      "…shall be stored for a minimum period of 24 months from the date of data generation.",
    effect:
      "Statutory minimum retention conflicts with RDTII 7.3 data-minimisation expectations.",
    risk: "medium",
  },
];

const RISK_TONE: Record<Finding["risk"], "red" | "amber" | "green"> = {
  high: "red",
  medium: "amber",
  low: "green",
};

export default function ExtensionPage() {
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [activeFinding, setActiveFinding] = React.useState<string>("f1");
  const [scanning, setScanning] = React.useState(false);
  const [scanProgress, setScanProgress] = React.useState(100);

  const runScan = () => {
    setScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setScanning(false);
          return 100;
        }
        return p + 8;
      });
    }, 90);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-text-muted">
            <Globe className="h-3 w-3" />
            <span>Browser Extension · In-context analysis</span>
          </div>
          <h1 className="mt-1.5 text-[26px] font-semibold tracking-tight">
            RegMap AI for Chrome
          </h1>
          <p className="mt-1 text-[13.5px] text-text-muted max-w-2xl">
            One-click RDTII analysis on any government portal, legal database, or gazette. The
            sidebar reads the page, surfaces relevant indicators, and pipes findings back to
            your review queue — no copy-paste, no context-switching.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="md">
            <Download className="h-4 w-4" />
            Add to Chrome
          </Button>
          <Button variant="secondary" size="md">
            <ExternalLink className="h-4 w-4" />
            Edge / Firefox
          </Button>
        </div>
      </div>

      {/* Browser mockup */}
      <Card className="overflow-hidden">
        <div className="bg-[#1f2025] rounded-t-[10px]">
          {/* Tab strip */}
          <div className="flex items-end gap-1 px-3 pt-2">
            <div className="flex items-center gap-2 bg-[#2c2d33] text-white/90 px-3 py-1.5 rounded-t-md text-[11.5px] max-w-[280px]">
              <div className="h-3 w-3 rounded-sm bg-gradient-to-br from-pink-300 to-amber-200 shrink-0" />
              <span className="truncate">Decree 53/2022/ND-CP — vanban.chinhphu.vn</span>
              <X className="h-3 w-3 text-white/40 shrink-0" />
            </div>
            <div className="flex items-center gap-2 bg-white/5 text-white/40 px-3 py-1.5 rounded-t-md text-[11.5px] max-w-[200px]">
              <span className="truncate">PDPD Decree 13/2023</span>
              <X className="h-3 w-3 shrink-0" />
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-2 px-3 py-2 bg-[#2c2d33]">
            <div className="flex items-center gap-1 text-white/60">
              <button className="h-7 w-7 grid place-items-center rounded-full hover:bg-white/10">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button className="h-7 w-7 grid place-items-center rounded-full hover:bg-white/10">
                <ArrowRight className="h-4 w-4" />
              </button>
              <button className="h-7 w-7 grid place-items-center rounded-full hover:bg-white/10">
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1 flex items-center gap-2 h-8 px-3 rounded-full bg-[#1f2025] text-white/80 text-[12px]">
              <Lock className="h-3 w-3 text-emerald-400" />
              <span className="truncate">
                vanban.chinhphu.vn/portal/Pages/2022-08-15/53-2022-ND-CP.aspx
              </span>
              <Star className="h-3.5 w-3.5 text-white/30 ml-auto" />
            </div>
            <div className="flex items-center gap-1">
              <button
                className={cn(
                  "h-7 w-7 grid place-items-center rounded-full transition-colors relative",
                  sidebarOpen
                    ? "bg-ai-blue/20 text-ai-blue ring-1 ring-ai-blue/40"
                    : "text-white/60 hover:bg-white/10",
                )}
                onClick={() => setSidebarOpen((o) => !o)}
                title="RegMap AI extension"
              >
                <ShieldCheck className="h-4 w-4" />
                {!sidebarOpen && (
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-ai-blue ring-2 ring-[#2c2d33]" />
                )}
              </button>
              <button className="h-7 w-7 grid place-items-center rounded-full text-white/60 hover:bg-white/10">
                <Puzzle className="h-4 w-4" />
              </button>
              <div className="h-6 w-6 ml-1 rounded-full bg-gradient-to-br from-[#fbcfe8] to-[#f9a8d4] grid place-items-center text-[9.5px] font-semibold text-[#1a1a1a]">
                RL
              </div>
            </div>
          </div>
        </div>

        {/* Viewport */}
        <div className="flex bg-bg-card" style={{ minHeight: 580 }}>
          {/* Webpage content */}
          <div className="flex-1 min-w-0 bg-white text-gray-900 overflow-hidden relative">
            {scanning && (
              <div className="absolute inset-x-0 top-0 z-10">
                <div className="h-0.5 bg-ai-blue/20">
                  <div
                    className="h-full bg-ai-blue transition-[width] duration-100"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
                <div className="px-4 py-1.5 bg-ai-blue/10 text-ai-blue text-[11px] font-medium flex items-center gap-2">
                  <Bot className="h-3 w-3" />
                  RegMap AI is reading the page · {scanProgress}%
                </div>
              </div>
            )}

            <div className="px-8 py-7 max-w-[680px] mx-auto">
              <div className="text-[10.5px] uppercase tracking-[0.16em] text-gray-500">
                Cổng thông tin điện tử Chính phủ
              </div>
              <h2 className="mt-2 text-[20px] font-semibold leading-tight text-gray-900">
                Decree No. 53/2022/ND-CP
              </h2>
              <div className="mt-1 text-[12px] text-gray-500">
                Detailing a number of articles of the Law on Cybersecurity · Effective 1
                October 2022
              </div>

              <div className="mt-6 space-y-4 text-[12.5px] leading-relaxed text-gray-800">
                <p>
                  <span className="font-semibold">Article 26.</span> Data to be stored in
                  Vietnam, the duration of storage and establishment of branches or
                  representative offices in Vietnam by foreign enterprises.
                </p>

                <Highlightable
                  id="h1"
                  active={activeFinding === "f1"}
                  tone="red"
                  onClick={() => setActiveFinding("f1")}
                >
                  <span className="font-medium">2.</span> Data required to be stored in
                  Vietnam includes: (a) personal data of service users in Vietnam; (b) data
                  created by service users in Vietnam, including account names, service usage
                  time, credit card information, email addresses, IP addresses of the most
                  recent log-in and log-out, and registered phone numbers; (c) data on
                  relationships of service users in Vietnam, including friends and groups
                  with which the user connects or interacts.
                </Highlightable>

                <Highlightable
                  id="h3"
                  active={activeFinding === "f3"}
                  tone="amber"
                  onClick={() => setActiveFinding("f3")}
                >
                  <span className="font-medium">3.</span> The data specified in clause 2 of
                  this Article shall be stored for a minimum period of 24 months from the
                  date of data generation. System logs serving investigations and the
                  handling of violations on cybersecurity shall be stored for a minimum
                  period of 12 months.
                </Highlightable>

                <Highlightable
                  id="h2"
                  active={activeFinding === "f2"}
                  tone="amber"
                  onClick={() => setActiveFinding("f2")}
                >
                  <span className="font-medium">4.</span> Foreign enterprises engaged in
                  business activities falling within one or more services prescribed in
                  clause 1 of this Article that violate Vietnamese law on cybersecurity,
                  used to harm the national security or social order and safety of Vietnam,
                  are required to store data prescribed in clause 2 of this Article in
                  Vietnam and establish a branch or representative office in Vietnam.
                </Highlightable>

                <p className="text-gray-500">
                  5. The Minister of Public Security shall, on a case-by-case basis, request
                  in writing the foreign enterprise specified in clause 4…
                </p>
              </div>
            </div>
          </div>

          {/* Side panel */}
          {sidebarOpen && (
            <aside className="w-[380px] shrink-0 border-l border-border bg-bg-elevated flex flex-col">
              {/* Panel header */}
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-ai-blue/15 text-ai-blue grid place-items-center">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[12.5px] font-semibold">RegMap AI</div>
                    <div className="text-[10px] text-text-muted">
                      RDTII v2.1 · in-page analysis
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="h-7 w-7 grid place-items-center rounded-md text-text-muted hover:text-text hover:bg-bg-card transition-colors"
                  title="Close panel"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Detected document */}
              <div className="px-4 py-3 border-b border-border bg-bg-card/40">
                <div className="text-[10px] uppercase tracking-[0.14em] text-text-muted mb-1">
                  Detected on this page
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[12.5px] font-medium leading-tight">
                    Decree 53/2022/ND-CP
                    <div className="mt-0.5 text-[11px] text-text-muted font-normal flex items-center gap-1.5">
                      <span>🇻🇳 Vietnam</span>
                      <span>·</span>
                      <span>Government gazette</span>
                    </div>
                  </div>
                  <Badge variant="green" className="shrink-0">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified source
                  </Badge>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-3 w-full justify-center"
                  onClick={runScan}
                  disabled={scanning}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {scanning ? "Analysing page…" : "Re-run RDTII analysis"}
                </Button>
              </div>

              {/* Findings list */}
              <div className="flex-1 overflow-y-auto">
                <div className="px-4 pt-3 pb-2 flex items-center justify-between">
                  <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
                    {FINDINGS.length} findings on this page
                  </div>
                  <button className="text-[10.5px] text-text-muted hover:text-text inline-flex items-center gap-0.5">
                    Sort by risk
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
                <ul className="space-y-2 px-3 pb-3">
                  {FINDINGS.map((f) => {
                    const isActive = activeFinding === f.id;
                    return (
                      <li key={f.id}>
                        <button
                          onClick={() => setActiveFinding(f.id)}
                          className={cn(
                            "w-full text-left rounded-lg border bg-bg-card px-3 py-2.5 transition-colors",
                            isActive
                              ? "border-ai-blue/50 bg-ai-blue-soft/30"
                              : "border-border hover:border-border-strong",
                          )}
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant={RISK_TONE[f.risk]} className="font-mono">
                              <AlertCircle className="h-3 w-3" />
                              {f.indicator}
                            </Badge>
                            <span className="text-[12px] font-medium leading-tight truncate">
                              {f.indicatorTitle}
                            </span>
                          </div>
                          <div className="mt-1 text-[10.5px] text-text-muted">
                            {f.pillar}
                          </div>
                          {isActive && (
                            <>
                              <blockquote className="mt-2 border-l-2 border-ai-blue pl-2 text-[11.5px] text-text-muted leading-relaxed italic">
                                {f.quote}
                              </blockquote>
                              <div className="mt-2 text-[11.5px] text-text leading-relaxed">
                                {f.effect}
                              </div>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-[10px] uppercase tracking-wider text-text-dim">
                                  Confidence
                                </span>
                                <span
                                  className={cn(
                                    "font-mono text-[11.5px] font-semibold",
                                    f.confidence >= 90 && "text-approved-green",
                                    f.confidence >= 75 &&
                                      f.confidence < 90 &&
                                      "text-ai-blue",
                                    f.confidence < 75 && "text-map-amber",
                                  )}
                                >
                                  {f.confidence}%
                                </span>
                              </div>
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Footer actions */}
              <div className="border-t border-border px-3 py-2.5 flex items-center gap-1.5 bg-bg-card/40">
                <Button variant="primary" size="sm" className="flex-1 justify-center">
                  <Link2 className="h-3.5 w-3.5" />
                  Send to review queue
                </Button>
                <Button variant="secondary" size="sm">
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </div>
            </aside>
          )}
        </div>
      </Card>

      {/* How it works */}
      <Card>
        <CardHeader>
          <CardTitle>How it works</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Step
              n={1}
              icon={MousePointerClick}
              title="Open the panel"
              body="Click the RegMap AI icon on any legal portal, gazette, or PDF preview. The sidebar docks to the right of your active tab."
            />
            <Step
              n={2}
              icon={Bot}
              title="Page is read in-place"
              body="The extension extracts the visible legal text, detects jurisdiction and document type, then runs RDTII indicator matching locally."
            />
            <Step
              n={3}
              icon={Sparkles}
              title="Findings overlay"
              body="Relevant provisions are highlighted inline with risk-coloured underlines. Click any finding to see the quote, effect and confidence."
            />
            <Step
              n={4}
              icon={Link2}
              title="One-click to queue"
              body="Send approved findings straight to your central review queue — citations, anchors and audit trail captured automatically."
            />
          </ol>
        </CardContent>
      </Card>

      {/* Trust + privacy */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TrustCard
          icon={ShieldCheck}
          title="Local-first extraction"
          body="Text extraction runs in the browser. Only verified citations and indicator matches are sent to RegMap servers — never the raw page."
        />
        <TrustCard
          icon={Lock}
          title="Allowlisted domains"
          body="The extension only activates on legal portals and gazettes you've added. Default list covers ASEAN government and ASEAN Secretariat domains."
        />
        <TrustCard
          icon={CheckCircle2}
          title="Audit-trail preserved"
          body="Every finding stamped with URL, scroll position, DOM anchor and timestamp — admissible in your standard compliance audit."
        />
      </div>
    </div>
  );
}

function Highlightable({
  id,
  active,
  tone,
  onClick,
  children,
}: {
  id: string;
  active: boolean;
  tone: "red" | "amber";
  onClick: () => void;
  children: React.ReactNode;
}) {
  const toneClass =
    tone === "red"
      ? "decoration-risk-red bg-risk-red/10 hover:bg-risk-red/15"
      : "decoration-map-amber bg-map-amber/10 hover:bg-map-amber/15";
  const activeRing =
    tone === "red"
      ? "ring-2 ring-risk-red/40 bg-risk-red/15"
      : "ring-2 ring-map-amber/40 bg-map-amber/15";
  return (
    <p
      id={id}
      onClick={onClick}
      className={cn(
        "rounded px-1.5 py-0.5 -mx-1.5 cursor-pointer underline decoration-wavy decoration-2 underline-offset-4 transition-colors",
        toneClass,
        active && activeRing,
      )}
    >
      {children}
    </p>
  );
}

function Step({
  n,
  icon: Icon,
  title,
  body,
}: {
  n: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <li className="rounded-xl border border-border bg-bg-card p-3.5">
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-ai-blue/15 text-ai-blue grid place-items-center">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          Step {n}
        </div>
      </div>
      <div className="mt-2.5 text-[13px] font-semibold leading-tight">{title}</div>
      <div className="mt-1 text-[11.5px] text-text-muted leading-relaxed">{body}</div>
    </li>
  );
}

function TrustCard({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-bg-card p-4">
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-approved-green-soft text-approved-green grid place-items-center">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-[13px] font-semibold">{title}</div>
      </div>
      <div className="mt-2 text-[12px] text-text-muted leading-relaxed">{body}</div>
    </div>
  );
}
