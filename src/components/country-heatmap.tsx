"use client";

import { INDICATORS } from "@/lib/rdtii";
import { JURISDICTIONS, GAPS, type GapStatus } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<GapStatus, string> = {
  compliant: "bg-approved-green/85 text-white",
  partial: "bg-map-amber/85 text-white",
  gap: "bg-risk-red/85 text-white",
  "not-addressed": "bg-neutral-grey-soft text-text-dim",
};

const STATUS_LABEL: Record<GapStatus, string> = {
  compliant: "Compliant",
  partial: "Partial",
  gap: "Gap",
  "not-addressed": "Not addressed",
};

export function CountryHeatmap() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[12px]">
        <thead>
          <tr>
            <th className="text-left text-text-muted font-medium pb-2 pl-1 sticky left-0 bg-bg-elevated/0 w-[140px]">
              Jurisdiction
            </th>
            {INDICATORS.map((ind) => (
              <th
                key={ind.id}
                className="text-center text-text-muted font-medium pb-2 px-1"
                title={ind.title}
              >
                <div className="text-[11px] font-mono">{ind.id}</div>
                <div className="text-[9.5px] text-text-dim leading-tight">
                  {ind.short}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {JURISDICTIONS.map((j) => (
            <tr key={j.code} className="border-t border-border/60">
              <td className="py-2 pl-1 font-medium">
                <span className="mr-2">{j.flag}</span>
                {j.name}
              </td>
              {INDICATORS.map((ind) => {
                const gap = GAPS.find(
                  (g) => g.jurisdiction === j.code && g.indicatorId === ind.id,
                );
                const status = gap?.status ?? "not-addressed";
                return (
                  <td key={ind.id} className="py-1.5 px-1">
                    <div
                      title={`${j.name} · ${ind.id} · ${STATUS_LABEL[status]}`}
                      className={cn(
                        "h-7 rounded text-[10px] font-medium grid place-items-center transition-transform hover:scale-[1.04] cursor-pointer",
                        STATUS_STYLE[status],
                      )}
                    >
                      {status === "not-addressed" ? "—" : STATUS_LABEL[status][0]}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center gap-4 text-[11px] text-text-muted">
        <Legend color="#10b981" label="Compliant" />
        <Legend color="#f59e0b" label="Partial" />
        <Legend color="#ef4444" label="Gap" />
        <Legend color="rgba(15,23,42,0.08)" label="Not addressed" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="h-2.5 w-2.5 rounded"
        style={{ background: color }}
      />
      {label}
    </div>
  );
}
