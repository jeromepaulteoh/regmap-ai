import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  tone = "ai",
  hint,
}: {
  label: string;
  value: string | number;
  delta?: string;
  icon: LucideIcon;
  tone?: "ai" | "amber" | "green" | "red" | "neutral";
  hint?: string;
}) {
  const toneStyles = {
    ai: "from-ai-blue/15 to-ai-blue/0 text-ai-blue",
    amber: "from-map-amber/15 to-map-amber/0 text-map-amber",
    green: "from-approved-green/15 to-approved-green/0 text-approved-green",
    red: "from-risk-red/15 to-risk-red/0 text-risk-red",
    neutral: "from-neutral-grey/15 to-neutral-grey/0 text-text-muted",
  };
  return (
    <div className="rounded-2xl border border-border bg-bg-elevated p-4 relative overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div
        className={cn(
          "absolute -top-8 -right-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-80 blur-2xl",
          toneStyles[tone],
        )}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[11.5px] uppercase tracking-[0.1em] text-text-muted font-medium">
            {label}
          </div>
          <div className="mt-1.5 text-2xl font-semibold tracking-tight">
            {value}
          </div>
          {hint && (
            <div className="mt-1 text-[11.5px] text-text-dim">{hint}</div>
          )}
          {delta && (
            <div className={cn("mt-1.5 text-[11.5px] font-medium", toneStyles[tone].split(" ").pop())}>
              {delta}
            </div>
          )}
        </div>
        <div
          className={cn(
            "h-9 w-9 rounded-md grid place-items-center",
            tone === "ai" && "bg-ai-blue-soft text-ai-blue",
            tone === "amber" && "bg-map-amber-soft text-map-amber",
            tone === "green" && "bg-approved-green-soft text-approved-green",
            tone === "red" && "bg-risk-red-soft text-risk-red",
            tone === "neutral" && "bg-neutral-grey-soft text-text-muted",
          )}
        >
          <Icon className="h-[18px] w-[18px]" />
        </div>
      </div>
    </div>
  );
}
