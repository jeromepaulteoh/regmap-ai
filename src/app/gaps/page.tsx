"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileSpreadsheet, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GapRow } from "@/components/gap-row";
import { JURISDICTIONS, gapsByJurisdiction, type JurisdictionCode } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "gap" | "partial" | "compliant" | "not-addressed";

const STATUS_OPTIONS: { value: StatusFilter; label: string; dot: string }[] = [
  { value: "all", label: "All statuses", dot: "bg-text-dim" },
  { value: "gap", label: "Gap", dot: "bg-risk-red" },
  { value: "partial", label: "Partial", dot: "bg-map-amber" },
  { value: "compliant", label: "Compliant", dot: "bg-approved-green" },
  { value: "not-addressed", label: "Not addressed", dot: "bg-text-dim" },
];

export default function GapsPage() {
  const [active, setActive] = React.useState<JurisdictionCode>("VN");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const rows = gapsByJurisdiction(active);

  const counts = {
    all: rows.length,
    gap: rows.filter((r) => r.status === "gap").length,
    partial: rows.filter((r) => r.status === "partial").length,
    compliant: rows.filter((r) => r.status === "compliant").length,
    "not-addressed": rows.filter((r) => r.status === "not-addressed").length,
  };

  const filtered = statusFilter === "all"
    ? rows
    : rows.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight">
            Gap Analysis
          </h1>
          <p className="mt-1 text-[13.5px] text-text-muted max-w-2xl">
            Side-by-side comparison of each domestic regime against the RDTII baseline. Conflicts and partial alignments expand to show recommended controls.
          </p>
        </div>
        <Link href="/report">
          <Button variant="primary" size="lg">
            <FileSpreadsheet className="h-4 w-4" />
            Generate compliance report
            <ArrowRight className="h-4 w-4 ml-0.5" />
          </Button>
        </Link>
      </div>

      {/* Country tabs + status filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {JURISDICTIONS.map((j) => {
            const isActive = active === j.code;
            const jrows = gapsByJurisdiction(j.code);
            const gapCount = jrows.filter((r) => r.status === "gap").length;
            return (
              <button
                key={j.code}
                onClick={() => setActive(j.code)}
                className={`flex items-center gap-2 px-4 h-10 rounded-lg border transition-colors text-[13px] font-medium ${
                  isActive
                    ? "bg-ai-blue-soft border-ai-blue/40 text-text shadow-[inset_0_0_0_1px_rgba(59,130,246,0.25)]"
                    : "bg-bg-card border-border text-text-muted hover:text-text"
                }`}
              >
                <span className="text-[14px]">{j.flag}</span>
                {j.name}
                {gapCount > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-risk-red/85 text-white text-[9.5px] font-semibold">
                    {gapCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <StatusFilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          counts={counts}
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-bg-card px-5 py-10 text-center text-[12.5px] text-text-muted">
            No indicators match this filter.
          </div>
        ) : (
          filtered.map((g) => (
            <GapRow key={`${g.jurisdiction}-${g.indicatorId}`} gap={g} />
          ))
        )}
      </div>
    </div>
  );
}

function StatusFilterDropdown({
  value,
  onChange,
  counts,
}: {
  value: StatusFilter;
  onChange: (v: StatusFilter) => void;
  counts: Record<StatusFilter, number>;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const current = STATUS_OPTIONS.find((o) => o.value === value)!;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 h-10 px-3 rounded-lg border border-border bg-bg-card text-[13px] font-medium text-text hover:border-border-strong transition-colors min-w-[200px]"
      >
        <span className={cn("h-2 w-2 rounded-full", current.dot)} />
        <span>{current.label}</span>
        <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-neutral-grey-soft text-text-muted text-[10.5px] font-semibold tabular-nums">
          {counts[value]}
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-text-muted ml-auto transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-30 w-[240px] rounded-lg border border-border bg-bg-card shadow-lg overflow-hidden">
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center gap-2 w-full px-3 h-9 text-[12.5px] text-left hover:bg-bg-elevated transition-colors",
                  isSelected && "bg-bg-elevated",
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", opt.dot)} />
                <span className="text-text">{opt.label}</span>
                <span className="ml-auto inline-flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-neutral-grey-soft text-text-muted text-[10.5px] font-semibold tabular-nums">
                    {counts[opt.value]}
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-ai-blue" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
