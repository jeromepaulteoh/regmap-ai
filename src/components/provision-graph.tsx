"use client";

import * as React from "react";
import {
  Network,
  ChevronDown,
  GitCompare,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  MAPPINGS,
  PROVISIONS,
  JURISDICTIONS,
  provisionById,
  lawById,
  mappingById,
  type JurisdictionCode,
} from "@/lib/mock-data";
import { getIndicator } from "@/lib/rdtii";

// A small, focused graph showing the active provision at the centre, with:
//   - the indicator it maps to (above)
//   - sibling provisions (other jurisdictions mapping to the same indicator) as orbiting nodes
//   - conflicts highlighted in red
// Designed to fit beside the AgentTrace on /review, NOT replace the full map.

type GraphNode = {
  id: string;
  type: "provision" | "indicator" | "law";
  label: string;
  sub?: string;
  jurisdiction?: JurisdictionCode;
  x: number;
  y: number;
  isActive?: boolean;
  isConflict?: boolean;
};

type GraphEdge = {
  from: string;
  to: string;
  tone: "primary" | "conflict" | "dim";
  label?: string;
};

const W = 520;
const H = 360;
const CX = W / 2;
const CY = H / 2;

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

const FLAG: Record<JurisdictionCode, string> = {
  SG: "🇸🇬",
  VN: "🇻🇳",
  ID: "🇮🇩",
  TH: "🇹🇭",
};

export function ProvisionGraph({ mappingId }: { mappingId: string }) {
  const [open, setOpen] = React.useState(true);
  const m = mappingById(mappingId);
  if (!m) return null;

  const ind = getIndicator(m.indicatorId);
  const prov = provisionById(m.provisionId);
  const law = lawById(prov.lawId);

  // Find sibling provisions: other mappings to the same indicator
  const siblings = MAPPINGS.filter(
    (mm) => mm.indicatorId === m.indicatorId && mm.id !== m.id,
  );

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Active provision in centre
  nodes.push({
    id: "active",
    type: "provision",
    label: `${prov.article}${prov.paragraph ? ` §${prov.paragraph}` : ""}`,
    sub: law.shortTitle,
    jurisdiction: law.jurisdiction,
    x: CX,
    y: CY,
    isActive: true,
  });

  // Indicator above
  nodes.push({
    id: "indicator",
    type: "indicator",
    label: ind.id,
    sub: ind.short,
    ...polar(110, 0),
  });
  edges.push({ from: "active", to: "indicator", tone: "primary", label: "maps_to" });

  // Sibling provisions arranged around
  siblings.forEach((sm, i) => {
    const sp = provisionById(sm.provisionId);
    const sl = lawById(sp.lawId);
    // Spread siblings around the bottom semicircle
    const angle = 90 + ((i - (siblings.length - 1) / 2) * (160 / Math.max(1, siblings.length)));
    const { x, y } = polar(130, angle);

    // Heuristic: high-risk + same-indicator siblings flagged as conflicts
    const isConflict =
      (sm.risk === "high" || sm.risk === "critical") &&
      sl.jurisdiction !== law.jurisdiction;

    const id = `sib-${sm.id}`;
    nodes.push({
      id,
      type: "provision",
      label: `${sp.article}${sp.paragraph ? ` §${sp.paragraph}` : ""}`,
      sub: sl.shortTitle,
      jurisdiction: sl.jurisdiction,
      x,
      y,
      isConflict,
    });
    edges.push({
      from: "indicator",
      to: id,
      tone: isConflict ? "conflict" : "dim",
    });
  });

  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-5 py-4 flex items-center gap-3 hover:bg-bg-card transition-colors"
      >
        <div className="h-9 w-9 rounded-md bg-map-amber-soft border border-map-amber/30 grid place-items-center text-map-amber">
          <Network className="h-4.5 w-4.5" />
        </div>
        <div className="text-left flex-1">
          <CardTitle className="!normal-case !tracking-normal !text-text !text-[14px] !font-semibold">
            How other jurisdictions handle this provision
          </CardTitle>
          <div className="text-[11px] text-text-muted mt-0.5">
            {siblings.length === 0
              ? `No other jurisdictions have a comparable provision on indicator ${ind.id} yet.`
              : `${siblings.length} other jurisdiction${siblings.length === 1 ? "" : "s"} have a comparable provision mapped to the same indicator.`}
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
        <CardContent className="border-t border-border/60 pt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
            {/* Graph */}
            <div className="rounded-lg border border-border bg-bg/30 overflow-hidden">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-[340px]"
                role="img"
                aria-label="Provision graph"
              >
                {/* Edges */}
                {edges.map((e, i) => {
                  const a = nodes.find((n) => n.id === e.from);
                  const b = nodes.find((n) => n.id === e.to);
                  if (!a || !b) return null;
                  const stroke =
                    e.tone === "primary"
                      ? "rgba(194,65,12,0.55)"
                      : e.tone === "conflict"
                        ? "rgba(190,18,60,0.7)"
                        : "rgba(15,23,42,0.18)";
                  return (
                    <g key={i}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={stroke}
                        strokeWidth={e.tone === "primary" ? 1.6 : 1.1}
                        strokeDasharray={e.tone === "conflict" ? "4 3" : undefined}
                      />
                      {e.label && (
                        <text
                          x={(a.x + b.x) / 2}
                          y={(a.y + b.y) / 2 - 4}
                          textAnchor="middle"
                          fontSize="9.5"
                          fill="rgba(194,65,12,0.85)"
                          fontFamily="ui-monospace, monospace"
                        >
                          {e.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Nodes */}
                {nodes.map((n) => {
                  if (n.type === "indicator") {
                    return (
                      <g key={n.id}>
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={26}
                          fill="#c2410c"
                          fillOpacity={0.92}
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                        <text
                          x={n.x}
                          y={n.y + 4}
                          textAnchor="middle"
                          fontSize="13"
                          fontWeight="700"
                          fill="#ffffff"
                        >
                          {n.label}
                        </text>
                        <text
                          x={n.x}
                          y={n.y + 44}
                          textAnchor="middle"
                          fontSize="10.5"
                          fill="#475569"
                        >
                          {n.sub}
                        </text>
                      </g>
                    );
                  }
                  // provision
                  const r = n.isActive ? 22 : 16;
                  const fill = n.isActive
                    ? "#4338ca"
                    : n.isConflict
                      ? "#be123c"
                      : "#047857";
                  return (
                    <g key={n.id}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={r}
                        fill={fill}
                        fillOpacity={n.isActive ? 0.95 : 0.82}
                        stroke="#ffffff"
                        strokeWidth={n.isActive ? 2 : 1}
                        style={
                          n.isActive
                            ? { filter: "drop-shadow(0 4px 10px rgba(67,56,202,0.25))" }
                            : undefined
                        }
                      />
                      {n.jurisdiction && (
                        <text
                          x={n.x}
                          y={n.y + 4}
                          textAnchor="middle"
                          fontSize={n.isActive ? "13" : "11"}
                        >
                          {FLAG[n.jurisdiction]}
                        </text>
                      )}
                      <text
                        x={n.x}
                        y={n.y + r + 12}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#0f172a"
                        fontFamily="ui-monospace, monospace"
                      >
                        {n.label}
                      </text>
                      <text
                        x={n.x}
                        y={n.y + r + 24}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#64748b"
                      >
                        {n.sub}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {/* Legend */}
              <div className="px-3 py-2 border-t border-border/60 flex items-center gap-3 text-[10px] text-text-muted">
                <Legend color="#4338ca" label="This provision" />
                <Legend color="#047857" label="Comparable provision" />
                <Legend color="#be123c" label="Conflict" />
                <Legend color="#c2410c" label="RDTII indicator" />
              </div>
            </div>

            {/* Sibling list panel */}
            <div className="space-y-2">
              <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
                Sibling provisions on{" "}
                <span className="text-map-amber font-mono">{ind.id}</span>
              </div>
              {siblings.length === 0 ? (
                <div className="rounded-md border border-dashed border-border bg-bg/30 px-3 py-3 text-[11.5px] text-text-muted">
                  No sibling provisions in the corpus yet.
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {siblings.map((sm) => {
                    const sp = provisionById(sm.provisionId);
                    const sl = lawById(sp.lawId);
                    const isConflict =
                      (sm.risk === "high" || sm.risk === "critical") &&
                      sl.jurisdiction !== law.jurisdiction;
                    return (
                      <li
                        key={sm.id}
                        className={cn(
                          "rounded-md border px-3 py-2 text-[11.5px]",
                          isConflict
                            ? "border-risk-red/30 bg-risk-red-soft/30"
                            : "border-border bg-bg-card/40",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[12px]">
                            {FLAG[sl.jurisdiction]}
                          </span>
                          <span className="font-medium">
                            {sl.shortTitle}
                          </span>
                          {isConflict && (
                            <Badge variant="red" className="ml-auto">
                              <GitCompare className="h-3 w-3" />
                              conflict
                            </Badge>
                          )}
                        </div>
                        <div className="mt-0.5 font-mono text-[10.5px] text-text-muted">
                          {sp.article}
                          {sp.paragraph ? ` §${sp.paragraph}` : ""} ·{" "}
                          {sm.state}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="pt-2 border-t border-border/60 text-[10.5px] text-text-dim">
                Across {JURISDICTIONS.length} jurisdictions · {PROVISIONS.length}{" "}
                provisions indexed
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}
