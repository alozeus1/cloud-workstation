"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition, StaggerList, StaggerItem } from "@/components/shared/PageTransition";
import { LabsListSkeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { mockLabs, mockLabProgress } from "@/lib/mock/fixtures";
import { difficultyColor, iconColorClass, formatRelative } from "@/lib/utils";
import type { Difficulty } from "@/lib/api/types";

const FILTERS: { label: string; value: string }[] = [
  { label: "All Labs", value: "all" },
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
];

export default function LabsPage() {
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100);
    return () => clearTimeout(t);
  }, []);

  const filtered = mockLabs.filter((lab) => {
    const matchDiff = filter === "all" || lab.difficulty === filter;
    const matchSearch = search === "" || lab.title.toLowerCase().includes(search.toLowerCase());
    return matchDiff && matchSearch;
  });

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-5xl mx-auto p-8 lg:p-10 space-y-8">
          {/* Header */}
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">My Labs</h2>
            <p className="text-slate-500 mt-1">Your assigned AWS lab modules for cohort S12.</p>
          </div>

          {/* Filters + Search */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    filter === f.value
                      ? "bg-primary text-white shadow-lg shadow-primary/20"
                      : "bg-[#161f2b] text-slate-400 hover:text-slate-200 border border-white/[0.07]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">search</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search labs..."
                className="pl-9 pr-4 py-2 bg-[#161f2b] border border-white/[0.07] rounded-lg text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-primary/50 w-56"
              />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Total Labs", value: mockLabs.length, icon: "science" },
              { label: "Completed", value: mockLabs.filter((l) => (mockLabProgress.find((p) => p.labId === l.id)?.percentComplete ?? 0) === 100).length, icon: "check_circle" },
              { label: "In Progress", value: mockLabProgress.filter((p) => p.percentComplete > 0 && p.percentComplete < 100).length, icon: "pending" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -1 }}
                className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-4 flex items-center gap-4"
              >
                <div className="size-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-xl">{stat.icon}</span>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-slate-100">{stat.value}</p>
                  <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Lab List */}
          {loading ? (
            <LabsListSkeleton count={5} />
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <span className="material-symbols-outlined text-5xl mb-4 block">search_off</span>
              <p className="font-semibold">No labs found matching your filters.</p>
              <button onClick={() => { setFilter("all"); setSearch(""); }} className="mt-4 text-primary text-sm font-semibold hover:underline">
                Clear filters
              </button>
            </div>
          ) : (
            <StaggerList className="space-y-4">
              {filtered.map((lab) => {
                const progress = mockLabProgress.find((p) => p.labId === lab.id);
                const pct = progress?.percentComplete ?? 0;

                return (
                  <StaggerItem key={lab.id}>
                    <motion.div
                      whileHover={{ y: -1 }}
                      className={`group bg-[#161f2b] border rounded-xl p-5 transition-all flex flex-col sm:flex-row gap-5 items-start sm:items-center ${
                        lab.unlocked
                          ? "border-white/[0.07] hover:border-primary/30"
                          : "border-white/[0.04] opacity-60"
                      }`}
                    >
                      {/* Icon */}
                      <div className={`size-16 rounded-xl flex items-center justify-center shrink-0 ${iconColorClass(lab.iconColor)}`}>
                        <span className="material-symbols-outlined text-4xl">{lab.icon}</span>
                      </div>

                      {/* Meta */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${difficultyColor(lab.difficulty as Difficulty)}`}>
                            {lab.difficulty}
                          </span>
                          <span className="text-xs text-slate-500">{lab.estimatedMinutes} min</span>
                          {lab.dueDate && (
                            <span className="text-xs text-slate-400">Due {formatRelative(lab.dueDate)}</span>
                          )}
                          {!lab.unlocked && (
                            <Badge variant="neutral">
                              <span className="material-symbols-outlined text-[12px] mr-0.5">lock</span>
                              Locked
                            </Badge>
                          )}
                        </div>
                        <h5 className="font-bold text-lg truncate text-slate-100">{lab.title}</h5>
                        <p className="text-sm text-slate-500 line-clamp-1 mt-0.5">{lab.description}</p>
                        {lab.prerequisites.length > 0 && (
                          <p className="text-xs text-slate-600 mt-1">
                            Requires: {lab.prerequisites.join(", ")}
                          </p>
                        )}
                      </div>

                      {/* Progress + CTA */}
                      <div className="w-full sm:w-auto flex flex-col items-end gap-2 shrink-0">
                        {pct > 0 && (
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <span>{pct}% Complete</span>
                            <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        )}
                        {lab.unlocked ? (
                          <Link
                            href={`/labs/${lab.id}`}
                            className="px-5 py-2 bg-slate-800 text-slate-200 rounded-lg text-sm font-bold group-hover:bg-primary group-hover:text-white transition-colors whitespace-nowrap"
                          >
                            {pct === 100 ? "Review" : pct > 0 ? "Resume" : "Start Lab"}
                          </Link>
                        ) : (
                          <span className="px-5 py-2 bg-slate-800/50 text-slate-600 rounded-lg text-sm font-bold cursor-not-allowed">
                            Locked
                          </span>
                        )}
                      </div>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerList>
          )}
        </div>
      </PageTransition>
    </AppShell>
  );
}
