import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "approve";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-[#0f172a] text-white hover:bg-[#1e293b]",
  secondary:
    "bg-bg-elevated border border-border-strong text-text hover:bg-bg-card",
  ghost: "bg-transparent text-text-muted hover:text-text hover:bg-neutral-grey-soft",
  danger:
    "bg-transparent border border-risk-red/40 text-risk-red hover:bg-risk-red-soft",
  approve:
    "bg-approved-green text-white hover:bg-emerald-700",
};

const SIZES: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[12px] rounded-full",
  md: "h-9 px-4 text-[13px] rounded-full",
  lg: "h-11 px-5 text-[14px] rounded-full",
};

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
  }
>(({ className, variant = "secondary", size = "md", ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center gap-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-blue/40 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
      VARIANTS[variant],
      SIZES[size],
      className,
    )}
    {...props}
  />
));
Button.displayName = "Button";
