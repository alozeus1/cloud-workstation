import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): { h: string; m: string; s: string } {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return {
    h: String(h).padStart(2, "0"),
    m: String(m).padStart(2, "0"),
    s: String(s).padStart(2, "0"),
  };
}

export function formatRelative(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatCurrency(usd: number): string {
  return `$${usd.toFixed(2)}`;
}

export function difficultyColor(difficulty: string): string {
  switch (difficulty) {
    case "beginner": return "text-emerald-400 bg-emerald-400/10";
    case "intermediate": return "text-amber-400 bg-amber-400/10";
    case "advanced": return "text-red-400 bg-red-400/10";
    default: return "text-slate-400 bg-slate-400/10";
  }
}

export function statusColor(status: string): string {
  switch (status.toUpperCase()) {
    case "READY": case "completed": return "text-emerald-400";
    case "PROVISIONING": case "in_progress": return "text-primary";
    case "PAUSED": return "text-amber-400";
    case "TERMINATING": case "FAILED": case "failed": return "text-red-400";
    case "TERMINATED": case "expired": return "text-slate-500";
    default: return "text-slate-400";
  }
}

export function iconColorClass(color: string): string {
  const map: Record<string, string> = {
    orange: "text-orange-400 bg-orange-400/10",
    blue: "text-blue-400 bg-blue-400/10",
    emerald: "text-emerald-400 bg-emerald-400/10",
    purple: "text-purple-400 bg-purple-400/10",
    yellow: "text-yellow-400 bg-yellow-400/10",
    red: "text-red-400 bg-red-400/10",
  };
  return map[color] ?? "text-slate-400 bg-slate-400/10";
}
