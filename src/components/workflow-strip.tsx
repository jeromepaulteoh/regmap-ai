"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CloudUpload,
  ScrollText,
  ScaleIcon,
  FileText,
  ArrowRight,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useReviewStore } from "@/components/review-store";
import { GAPS } from "@/lib/mock-data";

type Stage = {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
};

const STAGES: Stage[] = [
  {
    href: "/sources",
    label: "Ingest",
    icon: CloudUpload,
    description: "Discover & process",
  },
  {
    href: "/review",
    label: "Review",
    icon: ScrollText,
    description: "Verify each finding",
  },
  {
    href: "/gaps",
    label: "Gaps",
    icon: ScaleIcon,
    description: "Compare to RDTII",
  },
  {
    href: "/report",
    label: "Report",
    icon: FileText,
    description: "Sign-off & export",
  },
];

const VISIBLE_ROUTES = new Set(["/sources", "/review", "/gaps", "/report"]);

export function WorkflowStrip() {
  const pathname = usePathname();
  const { mappings } = useReviewStore();

  const isVisible = Array.from(VISIBLE_ROUTES).some((p) => pathname.startsWith(p));
  if (!isVisible) return null;

  const activeIdx = STAGES.findIndex((s) => pathname.startsWith(s.href));

  const pending = mappings.filter(
    (m) => m.state === "pending-review" || m.state === "ai-suggested",
  ).length;
  const approved = mappings.filter((m) => m.state === "approved").length;
  const gapCount = GAPS.filter((g) => g.status === "gap").length;
  const counters: Record<string, string | undefined> = {
    "/sources": undefined,
    "/review": pending > 0 ? `${pending} pending` : `${approved} approved`,
    "/gaps": `${gapCount} gaps`,
    "/report": approved > 0 ? `${approved} signed` : undefined,
  };

  return (
    <div className="border-b border-border bg-bg-card/60">
      <ol className="flex items-stretch gap-1 px-6 py-2.5">
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const isActive = i === activeIdx;
          const isPast = i < activeIdx;
          const counter = counters[s.href];
          return (
            <li key={s.href} className="flex items-stretch gap-1 min-w-0 flex-1">
              <Link
                href={s.href}
                className={cn(
                  "group flex-1 flex items-center gap-2.5 px-3 py-1.5 rounded-full transition-colors min-w-0",
                  isActive &&
                    "bg-[#0f172a] text-white",
                  isPast &&
                    "bg-approved-green-soft text-approved-green",
                  !isActive &&
                    !isPast &&
                    "text-text-muted hover:text-text hover:bg-neutral-grey-soft",
                )}
              >
                <div
                  className={cn(
                    "h-6 w-6 shrink-0 rounded-full grid place-items-center text-[10.5px] font-semibold",
                    isActive && "bg-white/15 text-white",
                    isPast && "bg-approved-green/20 text-approved-green",
                    !isActive && !isPast && "bg-neutral-grey-soft text-text-muted",
                  )}
                >
                  {isPast ? <CheckCircle2 className="h-3 w-3" /> : <Icon className="h-3 w-3" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={cn(
                      "text-[12px] font-semibold leading-tight",
                      isActive && "text-white",
                      !isActive && !isPast && "text-text",
                    )}
                  >
                    {s.label}
                  </div>
                  <div
                    className={cn(
                      "text-[10px] truncate leading-tight",
                      isActive ? "text-white/70" : isPast ? "text-approved-green/80" : "text-text-dim",
                    )}
                  >
                    {s.description}
                  </div>
                </div>
                {counter && (
                  <span
                    className={cn(
                      "shrink-0 px-1.5 h-4 rounded-full text-[9.5px] font-semibold inline-flex items-center",
                      isActive
                        ? "bg-white/20 text-white"
                        : isPast
                          ? "bg-approved-green/25 text-approved-green"
                          : "bg-bg-elevated border border-border text-text-muted",
                    )}
                  >
                    {counter}
                  </span>
                )}
              </Link>
              {i < STAGES.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-text-dim self-center shrink-0" />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
