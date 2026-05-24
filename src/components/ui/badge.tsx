import * as React from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "ai"
  | "amber"
  | "green"
  | "red"
  | "neutral"
  | "outline";

const VARIANTS: Record<Variant, string> = {
  ai: "bg-ai-blue-soft text-ai-blue",
  amber: "bg-map-amber-soft text-map-amber",
  green: "bg-approved-green-soft text-approved-green",
  red: "bg-risk-red-soft text-risk-red",
  neutral: "bg-neutral-grey-soft text-text-muted",
  outline: "bg-transparent text-text-muted border border-border-strong",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-tight",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
