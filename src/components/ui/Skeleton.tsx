"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  rounded?: "sm" | "md" | "lg" | "full";
}

export function Skeleton({ className, rounded = "md" }: SkeletonProps) {
  const roundedMap = {
    sm: "rounded",
    md: "rounded-lg",
    lg: "rounded-xl",
    full: "rounded-full",
  };
  return (
    <div
      className={cn(
        "skeleton",
        roundedMap[rounded],
        className
      )}
    />
  );
}

// ─── Dashboard Widget Skeleton ─────────────────────────────────────────────

export function DashboardWidgetSkeleton() {
  return (
    <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-16" rounded="full" />
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
      <Skeleton className="h-3 w-3/5" />
    </div>
  );
}

// ─── Lab List Item Skeleton ────────────────────────────────────────────────

export function LabListItemSkeleton() {
  return (
    <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-5 flex gap-5 items-center">
      {/* Icon */}
      <Skeleton className="size-16 shrink-0" rounded="lg" />
      {/* Content */}
      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-20" rounded="sm" />
          <Skeleton className="h-4 w-24" rounded="sm" />
        </div>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
      </div>
      {/* Action */}
      <div className="shrink-0 space-y-2 flex flex-col items-end">
        <Skeleton className="h-4 w-24" rounded="sm" />
        <Skeleton className="h-9 w-24" rounded="lg" />
      </div>
    </div>
  );
}

// ─── Labs Page Skeleton (multiple items) ──────────────────────────────────

export function LabsListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <LabListItemSkeleton key={i} />
      ))}
    </div>
  );
}

// ─── Log / Terminal Skeleton ───────────────────────────────────────────────

export function LogSkeleton({ lines = 6 }: { lines?: number }) {
  const widths = ["w-4/5", "w-2/3", "w-full", "w-3/4", "w-5/6", "w-1/2", "w-4/5", "w-3/4"];
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-3 w-16 shrink-0" rounded="sm" />
          <Skeleton className={cn("h-3", widths[i % widths.length])} rounded="sm" />
        </div>
      ))}
    </div>
  );
}

// ─── Progress Ring Skeleton ────────────────────────────────────────────────

export function ProgressRingSkeleton() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Skeleton className="size-40" rounded="full" />
      <Skeleton className="h-4 w-48" />
      <div className="w-full space-y-3">
        <div className="flex justify-between">
          <Skeleton className="h-3 w-32" rounded="sm" />
          <Skeleton className="h-3 w-12" rounded="sm" />
        </div>
        <div className="flex justify-between">
          <Skeleton className="h-3 w-24" rounded="sm" />
          <Skeleton className="h-3 w-16" rounded="sm" />
        </div>
      </div>
    </div>
  );
}

// ─── Table Row Skeleton ────────────────────────────────────────────────────

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-t border-white/[0.05]">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-4">
          <Skeleton
            className={cn("h-4", i === 0 ? "w-32" : i === cols - 1 ? "w-16" : "w-24")}
            rounded="sm"
          />
        </td>
      ))}
    </tr>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} cols={cols} />
      ))}
    </>
  );
}

// ─── Badge Grid Skeleton ───────────────────────────────────────────────────

export function BadgeGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border border-white/[0.07] rounded-xl p-5 space-y-3 flex flex-col items-center">
          <Skeleton className="size-14" rounded="full" />
          <Skeleton className="h-4 w-24" rounded="sm" />
          <Skeleton className="h-3 w-32" rounded="sm" />
          <Skeleton className="h-3 w-20" rounded="sm" />
        </div>
      ))}
    </div>
  );
}

// ─── Announcement Skeleton ─────────────────────────────────────────────────

export function AnnouncementSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border-l-2 border-slate-800 pl-3 py-1 space-y-2">
          <Skeleton className="h-3 w-16" rounded="sm" />
          <Skeleton className="h-4 w-48" rounded="sm" />
          <Skeleton className="h-3 w-full" rounded="sm" />
        </div>
      ))}
    </div>
  );
}

// ─── KPI Card Skeleton ─────────────────────────────────────────────────────

export function KPICardSkeleton() {
  return (
    <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-6 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" rounded="sm" />
        <Skeleton className="size-9" rounded="lg" />
      </div>
      <Skeleton className="h-9 w-20" rounded="sm" />
      <Skeleton className="h-3 w-32" rounded="sm" />
    </div>
  );
}

// ─── Ticket List Skeleton ─────────────────────────────────────────────────

export function TicketListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-white/[0.05]">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-36" rounded="sm" />
            <Skeleton className="h-4 w-16" rounded="full" />
          </div>
          <Skeleton className="h-3 w-48" rounded="sm" />
          <Skeleton className="h-3 w-24" rounded="sm" />
        </div>
      ))}
    </div>
  );
}
