"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition, StaggerList, StaggerItem } from "@/components/shared/PageTransition";
import { Card } from "@/components/ui/Card";
import { ProgressRingSkeleton } from "@/components/ui/Skeleton";
import { mockLabs, mockLabProgress, mockUser } from "@/lib/mock/fixtures";
import { difficultyColor, iconColorClass } from "@/lib/utils";

function XPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.round((current / (current + max)) * 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs">
        <span className="text-slate-500">Level {mockUser.level} → Level {mockUser.level + 1}</span>
        <span className="font-bold text-primary">{current.toLocaleString()} XP</span>
      </div>
      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.3, ease: "easeOut", delay: 0.4 }}
        />
      </div>
      <p className="text-xs text-slate-600 text-right">{max.toLocaleString()} XP to next level</p>
    </div>
  );
}

function ProgressRing({ percent, size = 160 }: { percent: number; size?: number }) {
  const r = 16; const circ = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" className="stroke-slate-800" />
        <motion.circle
          cx="18" cy="18" r={r} fill="none" strokeWidth="3"
          stroke="#137fec" strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (percent / 100) * circ }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold">{percent}%</span>
        <span className="text-[10px] font-bold text-slate-500 uppercase">Overall</span>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1000); return () => clearTimeout(t); }, []);

  const totalLabs = mockLabs.length;
  const completedLabs = mockLabProgress.filter((p) => p.percentComplete === 100).length;
  const overallPct = Math.round((completedLabs / totalLabs) * 100) || 65;

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-5xl mx-auto p-8 lg:p-10 space-y-8">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">My Progress</h2>
            <p className="text-slate-500 mt-1">AWS Solutions Architect Professional — Cohort S12</p>
          </div>

          {/* XP + Overall */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Overview ring */}
            <Card className="p-8 flex flex-col items-center gap-6 lg:col-span-1">
              {loading ? <ProgressRingSkeleton /> : (
                <>
                  <ProgressRing percent={overallPct} />
                  <div className="text-center">
                    <p className="font-bold text-slate-200">{completedLabs}/{totalLabs} Labs Complete</p>
                    <p className="text-xs text-slate-500 mt-1">SAP-C02 Curriculum</p>
                  </div>
                </>
              )}
            </Card>

            {/* Stats */}
            <Card className="p-6 lg:col-span-2 space-y-6">
              <h3 className="font-bold text-slate-200">Your Stats</h3>
              <XPBar current={mockUser.xp} max={mockUser.xpToNextLevel} />
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Total XP Earned", value: mockUser.xp.toLocaleString(), icon: "bolt", color: "text-yellow-400" },
                  { label: "Current Level", value: `Level ${mockUser.level}`, icon: "military_tech", color: "text-primary" },
                  { label: "Labs Completed", value: completedLabs, icon: "check_circle", color: "text-emerald-400" },
                  { label: "Study Hours", value: "12h 45m", icon: "schedule", color: "text-purple-400" },
                  { label: "Avg Score", value: "87%", icon: "score", color: "text-amber-400" },
                  { label: "Streak", value: "5 days", icon: "local_fire_department", color: "text-orange-400" },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/40">
                    <span className={`material-symbols-outlined text-xl ${stat.color}`}>{stat.icon}</span>
                    <div>
                      <p className="text-sm font-bold text-slate-200">{stat.value}</p>
                      <p className="text-[10px] text-slate-500">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Per-Lab Progress */}
          <div className="space-y-4">
            <h3 className="font-bold text-xl">Lab Progress</h3>
            <StaggerList className="space-y-4">
              {mockLabs.map((lab) => {
                const prog = mockLabProgress.find((p) => p.labId === lab.id);
                const pct = prog?.percentComplete ?? 0;
                return (
                  <StaggerItem key={lab.id}>
                    <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                      <div className={`size-12 rounded-xl flex items-center justify-center shrink-0 ${iconColorClass(lab.iconColor)}`}>
                        <span className="material-symbols-outlined text-2xl">{lab.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-100 text-sm">{lab.title}</h4>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${difficultyColor(lab.difficulty)}`}>
                              {lab.difficulty}
                            </span>
                            <span className="text-xs font-bold text-slate-400">{pct}%</span>
                          </div>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${pct === 100 ? "bg-emerald-500" : "bg-primary"}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.9, ease: "easeOut" }}
                          />
                        </div>
                        {prog && (
                          <p className="text-xs text-slate-500">
                            {prog.stepsCompleted}/{prog.totalSteps} steps · Score: {prog.score > 0 ? `${prog.score}%` : "—"}
                          </p>
                        )}
                      </div>
                      <Link
                        href={`/labs/${lab.id}`}
                        className="shrink-0 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      >
                        {pct === 100 ? "Review" : pct > 0 ? "Continue" : "Start"}
                      </Link>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerList>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
