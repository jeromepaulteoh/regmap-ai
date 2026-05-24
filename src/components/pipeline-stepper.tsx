import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PipelineStage } from "@/lib/mock-data";

const STAGES: { key: PipelineStage; label: string }[] = [
  { key: "ingested", label: "Ingested" },
  { key: "ocr", label: "OCR" },
  { key: "structured", label: "Structured" },
  { key: "evidence", label: "Evidence" },
  { key: "mapped", label: "Mapped" },
  { key: "ready", label: "Ready" },
];

export function PipelineStepper({
  stage,
  inFlight,
}: {
  stage: PipelineStage;
  inFlight?: PipelineStage;
}) {
  const idxStage = STAGES.findIndex((s) => s.key === stage);
  const idxFlight = inFlight ? STAGES.findIndex((s) => s.key === inFlight) : -1;

  return (
    <div className="flex items-center gap-1 w-full">
      {STAGES.map((s, i) => {
        const done = i <= idxStage;
        const flight = i === idxFlight;
        const upcoming = !done && !flight;
        return (
          <div key={s.key} className="flex-1 flex items-center gap-1 min-w-0">
            <div
              className={cn(
                "h-5 w-5 rounded-full grid place-items-center shrink-0 text-[10px] font-semibold",
                done && "bg-approved-green/85 text-white",
                flight && "bg-ai-blue text-white pipeline-pulse",
                upcoming && "bg-neutral-grey-soft text-text-dim border border-border",
              )}
            >
              {done ? <Check className="h-3 w-3" /> : i + 1}
            </div>
            <div
              className={cn(
                "text-[10.5px] font-medium hidden sm:block",
                done && "text-text",
                flight && "text-ai-blue",
                upcoming && "text-text-dim",
              )}
            >
              {s.label}
            </div>
            {i < STAGES.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-[2px] rounded",
                  i < idxStage && "bg-approved-green/60",
                  i === idxStage && idxFlight === idxStage + 1 && "shimmer-bar",
                  i >= idxStage && !(i === idxStage && idxFlight === idxStage + 1) && "bg-neutral-grey-soft",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
