import { cn } from "@/lib/utils";

export function Progress({
  value,
  tone = "ai",
  className,
}: {
  value: number;
  tone?: "ai" | "amber" | "green" | "red";
  className?: string;
}) {
  const colors = {
    ai: "bg-ai-blue",
    amber: "bg-map-amber",
    green: "bg-approved-green",
    red: "bg-risk-red",
  };
  return (
    <div
      className={cn(
        "h-1.5 w-full rounded-full bg-neutral-grey-soft overflow-hidden",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full transition-[width]", colors[tone])}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
