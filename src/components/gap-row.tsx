"use client";

import * as React from "react";
import { ChevronDown, AlertTriangle, ShieldCheck, MinusCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GapEntry } from "@/lib/mock-data";
import { getIndicator } from "@/lib/rdtii";
import { Badge } from "@/components/ui/badge";

const STATUS_META = {
  compliant: {
    label: "Compliant",
    variant: "green" as const,
    icon: ShieldCheck,
    summary: "Domestic provision aligns with the RDTII baseline.",
  },
  partial: {
    label: "Partial",
    variant: "amber" as const,
    icon: AlertCircle,
    summary: "Domestic provision overlaps but introduces friction or sectoral carve-outs.",
  },
  gap: {
    label: "Gap",
    variant: "red" as const,
    icon: AlertTriangle,
    summary: "Domestic provision diverges materially from the RDTII baseline.",
  },
  "not-addressed": {
    label: "Not addressed",
    variant: "neutral" as const,
    icon: MinusCircle,
    summary: "No domestic provision identified for this indicator.",
  },
} as const;

export function GapRow({ gap }: { gap: GapEntry }) {
  const ind = getIndicator(gap.indicatorId);
  const meta = STATUS_META[gap.status];
  const Icon = meta.icon;
  const [open, setOpen] = React.useState(gap.status === "gap");

  const expandable = gap.status !== "compliant" || gap.recommendedControls.length > 0;

  return (
    <div
      className={cn(
        "rounded-xl border bg-bg-elevated/70 transition-colors overflow-hidden",
        gap.status === "gap" && "border-risk-red/35",
        gap.status === "partial" && "border-map-amber/35",
        gap.status === "compliant" && "border-approved-green/30",
        gap.status === "not-addressed" && "border-border",
      )}
    >
      <button
        onClick={() => expandable && setOpen((o) => !o)}
        className={cn(
          "w-full text-left px-5 py-4 flex items-start gap-4",
          expandable && "hover:bg-bg-card",
        )}
      >
        {/* indicator id */}
        <div className="shrink-0 w-[48px]">
          <div className="font-mono text-[16px] font-semibold text-map-amber">
            {ind.id}
          </div>
          <div className="text-[10px] text-text-dim uppercase tracking-wider">
            P{ind.pillar}
          </div>
        </div>

        {/* RDTII standard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 gap-4 min-w-0">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
              RDTII baseline
            </div>
            <div className="mt-0.5 text-[12.5px] text-text-muted leading-relaxed">
              {ind.standard}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
              Domestic mapping
              {gap.domesticCitation && (
                <Badge variant="outline" className="font-mono text-[9.5px]">
                  {gap.domesticCitation}
                </Badge>
              )}
            </div>
            <div className="mt-0.5 text-[12.5px] leading-relaxed text-text">
              {gap.domesticSummary}
            </div>
          </div>
        </div>

        {/* status pill */}
        <div className="shrink-0 flex items-center gap-2">
          <Badge variant={meta.variant} className="text-[11px] py-1 px-2">
            <Icon className="h-3.5 w-3.5" />
            {meta.label}
          </Badge>
          {expandable && (
            <ChevronDown
              className={cn(
                "h-4 w-4 text-text-muted transition-transform shrink-0",
                open && "rotate-180",
              )}
            />
          )}
        </div>
      </button>

      {open && expandable && (
        <div className="px-5 pb-5 pt-0 border-t border-border/60 bg-bg/40">
          {gap.conflict && (
            <div className="mt-4">
              <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-risk-red">
                <AlertTriangle className="h-3.5 w-3.5" />
                Identified conflict
              </div>
              <div className="mt-1 text-[12.5px] text-text leading-relaxed">
                {gap.conflict}
              </div>
            </div>
          )}
          {gap.recommendedControls.length > 0 && (
            <div className="mt-4">
              <div className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted mb-2">
                Recommended controls
              </div>
              <ul className="space-y-1.5">
                {gap.recommendedControls.map((c) => (
                  <li
                    key={c}
                    className="text-[12.5px] text-text-muted flex items-start gap-2"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-ai-blue mt-0.5 shrink-0" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
