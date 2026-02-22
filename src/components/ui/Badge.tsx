"use client";

import { cn } from "@/lib/utils";

type Variant = "primary" | "success" | "warning" | "danger" | "neutral" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: Variant;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<Variant, string> = {
  primary: "bg-primary/15 text-primary border-primary/20",
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  danger:  "bg-red-500/15 text-red-400 border-red-500/20",
  neutral: "bg-slate-700/60 text-slate-300 border-slate-700",
  outline: "bg-transparent text-slate-400 border-slate-700",
};

const dotColors: Record<Variant, string> = {
  primary: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger:  "bg-red-500",
  neutral: "bg-slate-400",
  outline: "bg-slate-400",
};

export function Badge({ children, variant = "neutral", dot = false, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span className={cn("size-1.5 rounded-full", dotColors[variant])} />
      )}
      {children}
    </span>
  );
}

// ─── Status badge specifically for session/step status ────────────────────

type StatusValue = string;

export function StatusBadge({ status }: { status: StatusValue }) {
  const normalized = status.toUpperCase();

  const config: Record<string, { variant: Variant; label: string; dot?: boolean }> = {
    READY:        { variant: "success", label: "Ready", dot: true },
    PROVISIONING: { variant: "primary", label: "Provisioning", dot: true },
    PAUSED:       { variant: "warning", label: "Paused" },
    TERMINATING:  { variant: "danger",  label: "Terminating", dot: true },
    TERMINATED:   { variant: "neutral", label: "Terminated" },
    FAILED:       { variant: "danger",  label: "Failed" },
    COMPLETED:    { variant: "success", label: "Completed" },
    EXPIRED:      { variant: "neutral", label: "Expired" },
    PASSED:       { variant: "success", label: "Passed" },
    IN_PROGRESS:  { variant: "primary", label: "In Progress", dot: true },
    PENDING:      { variant: "neutral", label: "Pending" },
    OPEN:         { variant: "primary", label: "Open" },
    RESOLVED:     { variant: "success", label: "Resolved" },
    CLOSED:       { variant: "neutral", label: "Closed" },
  };

  const cfg = config[normalized] ?? { variant: "neutral" as Variant, label: status };
  return <Badge variant={cfg.variant} dot={cfg.dot}>{cfg.label}</Badge>;
}
