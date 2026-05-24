"use client";

import * as React from "react";
import { INDICATORS, PILLARS } from "@/lib/rdtii";
import {
  LAWS,
  PROVISIONS,
  MAPPINGS,
  JURISDICTIONS,
  lawById,
  provisionById,
} from "@/lib/mock-data";

type Node = {
  id: string;
  type: "core" | "pillar" | "indicator" | "law" | "provision";
  label: string;
  x: number;
  y: number;
  data?: unknown;
};

type Edge = { from: string; to: string; tone?: "ai" | "amber" | "green" | "dim" };

const W = 1100;
const H = 640;
const CX = W / 2;
const CY = H / 2;

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

export function KnowledgeGraph({
  filterPillar,
  filterCountry,
}: {
  filterPillar: 6 | 7 | "all";
  filterCountry: "all" | "SG" | "VN" | "ID" | "TH";
}) {
  const [hover, setHover] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<string | null>("ind-6.2");

  const nodes: Node[] = React.useMemo(() => {
    const out: Node[] = [];
    out.push({ id: "core", type: "core", label: "RDTII v2.1", x: CX, y: CY });

    // Two pillars
    out.push({
      id: "pillar-6",
      type: "pillar",
      label: "Pillar 6 · Cross-Border",
      ...polar(150, 270),
    });
    out.push({
      id: "pillar-7",
      type: "pillar",
      label: "Pillar 7 · Domestic DP",
      ...polar(150, 90),
    });

    // 10 indicators positioned around their pillar
    INDICATORS.forEach((ind, i) => {
      const local = i % 5; // 0..4 within pillar
      if (ind.pillar === 6) {
        const startDeg = 200; // top-left
        const span = 140; // covers 200..340 (left/up)
        const deg = startDeg + (local / 4) * span;
        out.push({
          id: `ind-${ind.id}`,
          type: "indicator",
          label: ind.id,
          ...polar(255, deg),
          data: ind,
        });
      } else {
        const startDeg = 20;
        const span = 140;
        const deg = startDeg + (local / 4) * span;
        out.push({
          id: `ind-${ind.id}`,
          type: "indicator",
          label: ind.id,
          ...polar(255, deg),
          data: ind,
        });
      }
    });

    // Laws + provisions further out, by jurisdiction sector
    const sectorByJ: Record<string, number> = {
      SG: 145,
      VN: 215,
      ID: 325,
      TH: 35,
    };
    LAWS.forEach((l, i) => {
      const base = sectorByJ[l.jurisdiction];
      const offset = (i % 2 === 0 ? -22 : 22) + ((i % 3) - 1) * 12;
      const { x, y } = polar(360, base + offset);
      out.push({ id: `law-${l.id}`, type: "law", label: l.shortTitle, x, y, data: l });
    });

    PROVISIONS.forEach((p, i) => {
      const law = lawById(p.lawId);
      const base = sectorByJ[law.jurisdiction];
      const jitter = ((i * 13) % 70) - 35;
      const { x, y } = polar(450, base + jitter);
      out.push({ id: `prov-${p.id}`, type: "provision", label: `${p.article}`, x, y, data: p });
    });

    return out;
  }, []);

  const edges: Edge[] = React.useMemo(() => {
    const out: Edge[] = [];
    out.push({ from: "core", to: "pillar-6", tone: "dim" });
    out.push({ from: "core", to: "pillar-7", tone: "dim" });
    INDICATORS.forEach((i) =>
      out.push({ from: `pillar-${i.pillar}`, to: `ind-${i.id}`, tone: "dim" }),
    );
    MAPPINGS.forEach((m) => {
      const tone =
        m.state === "approved" ? "green" : m.state === "ai-suggested" ? "amber" : "ai";
      out.push({ from: `ind-${m.indicatorId}`, to: `prov-${m.provisionId}`, tone });
      const prov = provisionById(m.provisionId);
      out.push({ from: `prov-${m.provisionId}`, to: `law-${prov.lawId}`, tone: "dim" });
    });
    return out;
  }, []);

  const filteredEdges = edges.filter((e) => {
    if (filterPillar !== "all") {
      if (e.from === `pillar-${filterPillar}`) return true;
      if (e.from.startsWith("ind-")) {
        const id = e.from.slice(4);
        const ind = INDICATORS.find((i) => i.id === id);
        if (ind && ind.pillar === filterPillar) return true;
      }
      // fall through to also include link from pillar core for context
      if (e.from === "core" && e.to === `pillar-${filterPillar}`) return true;
      return false;
    }
    return true;
  });

  const visibleNodes = nodes.filter((n) => {
    if (filterCountry !== "all" && (n.type === "law" || n.type === "provision")) {
      const law = n.type === "law" ? (n.data as ReturnType<typeof lawById>) : lawById((n.data as ReturnType<typeof provisionById>).lawId);
      if (law.jurisdiction !== filterCountry) return false;
    }
    if (filterPillar !== "all") {
      if (n.type === "pillar" && n.id !== `pillar-${filterPillar}`) return false;
      if (n.type === "indicator") {
        const id = n.id.slice(4);
        const ind = INDICATORS.find((i) => i.id === id);
        if (ind && ind.pillar !== filterPillar) return false;
      }
    }
    return true;
  });

  const idToNode = new Map(nodes.map((n) => [n.id, n]));
  const sel = selected ? idToNode.get(selected) : null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
      <div className="rounded-xl border border-border bg-bg-elevated/70 overflow-hidden relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[640px]">
          <defs>
            <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* concentric rings */}
          {[150, 255, 360, 450].map((r) => (
            <circle
              key={r}
              cx={CX}
              cy={CY}
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="2 6"
            />
          ))}

          {/* edges */}
          {filteredEdges.map((e, i) => {
            const a = idToNode.get(e.from);
            const b = idToNode.get(e.to);
            if (!a || !b) return null;
            const visibleA = visibleNodes.includes(a);
            const visibleB = visibleNodes.includes(b);
            if (!visibleA || !visibleB) return null;
            const stroke =
              e.tone === "green"
                ? "rgba(16,185,129,0.55)"
                : e.tone === "amber"
                  ? "rgba(245,158,11,0.5)"
                  : e.tone === "ai"
                    ? "rgba(59,130,246,0.5)"
                    : "rgba(255,255,255,0.08)";
            const sw = e.tone === "dim" ? 1 : 1.4;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={stroke}
                strokeWidth={sw}
              />
            );
          })}

          {/* core glow */}
          <circle cx={CX} cy={CY} r={70} fill="url(#coreGrad)" />

          {/* nodes */}
          {visibleNodes.map((n) => {
            const isSel = selected === n.id;
            const isHover = hover === n.id;
            if (n.type === "core") {
              return (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={36}
                    fill="#0d1730"
                    stroke="rgba(59,130,246,0.7)"
                    strokeWidth={1.5}
                  />
                  <text
                    x={n.x}
                    y={n.y - 4}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#e6edf7"
                    fontWeight="600"
                  >
                    RDTII
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 9}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#8a99b3"
                  >
                    v2.1
                  </text>
                </g>
              );
            }
            if (n.type === "pillar") {
              const fill = n.id === "pillar-6" ? "#1d4ed8" : "#0e7490";
              return (
                <g
                  key={n.id}
                  onClick={() => setSelected(n.id)}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer"
                >
                  <circle cx={n.x} cy={n.y} r={26} fill={fill} stroke="white" strokeWidth={isSel ? 2 : 1} fillOpacity={0.85} />
                  <text x={n.x} y={n.y + 3} textAnchor="middle" fontSize="11" fill="white" fontWeight="600">
                    {n.label.split("·")[0].trim()}
                  </text>
                </g>
              );
            }
            if (n.type === "indicator") {
              return (
                <g
                  key={n.id}
                  onClick={() => setSelected(n.id)}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isSel || isHover ? 17 : 14}
                    fill="#f59e0b"
                    fillOpacity={isSel ? 0.95 : 0.7}
                    stroke={isSel ? "white" : "rgba(245,158,11,0.6)"}
                    strokeWidth={isSel ? 2 : 1}
                  />
                  <text x={n.x} y={n.y + 3.5} textAnchor="middle" fontSize="9.5" fill="#0a1224" fontWeight="700">
                    {n.label}
                  </text>
                </g>
              );
            }
            if (n.type === "law") {
              return (
                <g
                  key={n.id}
                  onClick={() => setSelected(n.id)}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isSel ? 11 : 9}
                    fill="#3b82f6"
                    fillOpacity={0.85}
                    stroke={isSel ? "white" : "rgba(59,130,246,0.6)"}
                  />
                  <text
                    x={n.x}
                    y={n.y + 22}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#e6edf7"
                  >
                    {n.label}
                  </text>
                </g>
              );
            }
            if (n.type === "provision") {
              return (
                <g
                  key={n.id}
                  onClick={() => setSelected(n.id)}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isSel ? 6.5 : 4.5}
                    fill="#10b981"
                    stroke={isSel ? "white" : "rgba(16,185,129,0.6)"}
                  />
                </g>
              );
            }
            return null;
          })}

          {/* sector labels */}
          {JURISDICTIONS.map((j, i) => {
            const angles = [145, 215, 325, 35];
            const { x, y } = polar(495, angles[i]);
            return (
              <text
                key={j.code}
                x={x}
                y={y}
                textAnchor="middle"
                fontSize="11"
                fill="#8a99b3"
                fontWeight="600"
              >
                {j.flag} {j.name}
              </text>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 flex items-center gap-3 text-[10.5px] text-text-muted bg-bg/70 backdrop-blur-sm px-2.5 py-1.5 rounded">
          <Dot color="#3b82f6" /> Law
          <Dot color="#10b981" /> Provision
          <Dot color="#f59e0b" /> Indicator
          <span className="ml-2 inline-flex items-center gap-1">
            <span className="h-[2px] w-4 bg-approved-green/70" /> approved
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-[2px] w-4 bg-map-amber/70" /> AI-suggested
          </span>
        </div>
      </div>

      {/* Side panel */}
      <SidePanel selectedNode={sel} />
    </div>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
    </span>
  );
}

function SidePanel({ selectedNode }: { selectedNode: Node | null | undefined }) {
  if (!selectedNode) {
    return (
      <div className="rounded-xl border border-border bg-bg-elevated/70 p-5 text-text-muted text-[12.5px]">
        Click any node to inspect provenance, citations, and connected provisions.
      </div>
    );
  }

  if (selectedNode.type === "indicator") {
    const ind = selectedNode.data as (typeof INDICATORS)[number];
    const linked = MAPPINGS.filter((m) => m.indicatorId === ind.id);
    return (
      <div className="rounded-xl border border-border bg-bg-elevated/70 p-5 space-y-3 text-[12.5px]">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-text-muted">
            Indicator
          </div>
          <div className="mt-1 text-[15px] font-semibold">
            <span className="text-map-amber font-mono">{ind.id}</span>{" · "}
            {ind.title}
          </div>
        </div>
        <div className="text-text-muted leading-relaxed">{ind.standard}</div>
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-1.5">
            Linked provisions ({linked.length})
          </div>
          <ul className="space-y-1.5">
            {linked.map((m) => {
              const p = provisionById(m.provisionId);
              const law = lawById(p.lawId);
              return (
                <li key={m.id} className="text-[11.5px] text-text-muted flex items-start gap-2">
                  <span className="font-mono text-[10px] text-ai-blue">
                    {law.jurisdiction}
                  </span>
                  <span>
                    {law.shortTitle} · {p.article}
                    {p.paragraph ? ` §${p.paragraph}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  if (selectedNode.type === "law") {
    const law = selectedNode.data as (typeof LAWS)[number];
    const provs = PROVISIONS.filter((p) => p.lawId === law.id);
    return (
      <div className="rounded-xl border border-border bg-bg-elevated/70 p-5 space-y-3 text-[12.5px]">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-text-muted">
            Law
          </div>
          <div className="mt-1 text-[14.5px] font-semibold">{law.shortTitle}</div>
          <div className="text-text-muted text-[11.5px] mt-0.5">{law.fullTitle}</div>
        </div>
        <div className="text-[11px] text-text-muted">
          {law.citationKey} · {law.language} · {law.pages} pp · enacted {law.yearEnacted}
        </div>
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-1.5">
            Mapped provisions ({provs.length})
          </div>
          <ul className="space-y-1 text-[11.5px]">
            {provs.map((p) => (
              <li key={p.id} className="text-text-muted">
                {p.article}
                {p.paragraph ? ` §${p.paragraph}` : ""} · p.{p.page}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (selectedNode.type === "provision") {
    const p = selectedNode.data as (typeof PROVISIONS)[number];
    const law = lawById(p.lawId);
    const m = MAPPINGS.find((mm) => mm.provisionId === p.id);
    return (
      <div className="rounded-xl border border-border bg-bg-elevated/70 p-5 space-y-3 text-[12.5px]">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-text-muted">
            Provision
          </div>
          <div className="mt-1 font-mono text-[12.5px] text-ai-blue">
            {law.shortTitle} · {p.article}
            {p.paragraph ? ` §${p.paragraph}` : ""} · p.{p.page}
          </div>
        </div>
        <blockquote className="border-l-2 border-ai-blue pl-3 text-text-muted leading-relaxed">
          {p.text}
        </blockquote>
        {m && (
          <div className="text-[11.5px] text-text-muted">
            Mapped to{" "}
            <span className="text-map-amber font-mono">{m.indicatorId}</span> ·
            confidence {m.confidence}% · {m.state}
          </div>
        )}
      </div>
    );
  }

  if (selectedNode.type === "pillar") {
    const id = selectedNode.id === "pillar-6" ? 6 : 7;
    const pillar = PILLARS[id];
    return (
      <div className="rounded-xl border border-border bg-bg-elevated/70 p-5 space-y-3 text-[12.5px]">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.16em] text-text-muted">
            Pillar
          </div>
          <div className="mt-1 text-[15px] font-semibold">
            Pillar {pillar.id} · {pillar.title}
          </div>
        </div>
        <div className="text-text-muted leading-relaxed">{pillar.description}</div>
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-1.5">
            Indicators
          </div>
          <ul className="space-y-1 text-[11.5px]">
            {pillar.indicators.map((i) => (
              <li key={i.id} className="text-text-muted">
                <span className="font-mono text-map-amber mr-2">{i.id}</span>
                {i.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return null;
}
