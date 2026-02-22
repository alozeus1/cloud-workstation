"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition, StaggerList, StaggerItem } from "@/components/shared/PageTransition";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LabsListSkeleton, DashboardWidgetSkeleton, AnnouncementSkeleton, ProgressRingSkeleton } from "@/components/ui/Skeleton";
import { mockLabs, mockLabProgress, mockAnnouncements, mockUser } from "@/lib/mock/fixtures";
import { formatRelative, difficultyColor, iconColorClass } from "@/lib/utils";
import { SessionTimer } from "@/components/sandbox/SessionTimer";

function ProgressRing({ percent }: { percent: number }) {
  const r = 16;
  const circ = 2 * Math.PI * r;
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDisplayed(percent), 300);
    return () => clearTimeout(t);
  }, [percent]);

  return (
    <div className="relative size-40">
      <svg className="size-full -rotate-90" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" className="stroke-slate-800" />
        <motion.circle
          cx="18" cy="18" r={r} fill="none" strokeWidth="3"
          stroke="#137fec" strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (displayed / 100) * circ }}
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

export default function DashboardPage() {
  const [labsLoading, setLabsLoading] = useState(true);
  const [widgetLoading, setWidgetLoading] = useState(true);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);

  // Simulate staggered data loading
  useEffect(() => {
    const t1 = setTimeout(() => setLabsLoading(false), 1200);
    const t2 = setTimeout(() => setWidgetLoading(false), 900);
    const t3 = setTimeout(() => setAnnouncementsLoading(false), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const labs = mockLabs.slice(0, 3);
  const overallProgress = 65;

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-6xl mx-auto p-8 lg:p-10 space-y-8">
          {/* Welcome */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">
                Student Dashboard
              </h2>
              <p className="text-slate-500 mt-1">
                Ready to engineer? You have {labs.length} pending AWS labs this week.
              </p>
            </div>
            <Link
              href="/labs"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#161f2b] border border-white/[0.08] rounded-lg text-sm font-semibold hover:bg-slate-800 transition-all"
            >
              <span className="material-symbols-outlined text-lg text-slate-400">calendar_today</span>
              View All Labs
            </Link>
          </div>

          {/* Active Sandbox Hero */}
          <motion.div
            className="relative overflow-hidden rounded-2xl bg-[#0d1621] border border-white/[0.07] shadow-2xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent pointer-events-none" />
            <div className="absolute inset-0 cloud-grid opacity-40 pointer-events-none" />
            <div className="relative flex flex-col lg:flex-row p-8 gap-8 items-center">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg text-xl">speed</span>
                  <span className="text-sm font-bold uppercase tracking-wider text-primary">Sandbox Environment</span>
                </div>
                <h3 className="text-2xl font-bold text-white">Cloud Engineering Workstation</h3>
                <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">public</span>
                    Region: us-east-1
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">dns</span>
                    Instance: t3.medium
                  </div>
                </div>
                <p className="text-slate-400 text-sm max-w-lg">
                  Your temporary AWS environment is ready for deployment. All resources will be automatically terminated when the session expires.
                </p>
              </div>

              <div className="flex flex-col items-center gap-6 min-w-[280px]">
                <SessionTimer totalSeconds={4 * 3600} compact />
                <Link
                  href="/sandbox"
                  className="w-full bg-primary hover:bg-[#0d6acc] text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-primary/20"
                >
                  <span className="material-symbols-outlined">rocket_launch</span>
                  Launch Sandbox
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Two-column grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Assigned Labs — 2/3 width */}
            <div className="lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="text-xl font-bold">Assigned Labs</h4>
                <Link href="/labs" className="text-primary text-sm font-semibold hover:underline">View All</Link>
              </div>

              {labsLoading ? (
                <LabsListSkeleton count={3} />
              ) : (
                <StaggerList className="space-y-4">
                  {labs.map((lab) => {
                    const progress = mockLabProgress.find((p) => p.labId === lab.id);
                    const pct = progress?.percentComplete ?? 0;
                    return (
                      <StaggerItem key={lab.id}>
                        <motion.div
                          whileHover={{ y: -1 }}
                          className="group bg-[#161f2b] border border-white/[0.07] rounded-xl p-5 hover:border-primary/30 transition-all flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                        >
                          <div className={`size-16 rounded-xl flex items-center justify-center shrink-0 ${iconColorClass(lab.iconColor)}`}>
                            <span className="material-symbols-outlined text-4xl">{lab.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${difficultyColor(lab.difficulty)}`}>
                                {lab.difficulty}
                              </span>
                              {lab.dueDate && (
                                <span className="text-xs text-slate-400">
                                  Due {formatRelative(lab.dueDate)}
                                </span>
                              )}
                            </div>
                            <h5 className="font-bold text-lg truncate text-slate-100">{lab.title}</h5>
                            <p className="text-sm text-slate-500 line-clamp-1 mt-0.5">{lab.description}</p>
                          </div>
                          <div className="w-full sm:w-auto flex flex-col items-end gap-2 shrink-0">
                            {pct > 0 && (
                              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                                <span>{pct}% Complete</span>
                                <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            )}
                            <Link
                              href={`/labs/${lab.id}`}
                              className="px-4 py-2 bg-slate-800 text-slate-200 rounded-lg text-sm font-bold group-hover:bg-primary group-hover:text-white transition-colors"
                            >
                              {pct > 0 ? "Resume" : "Start Lab"}
                            </Link>
                          </div>
                        </motion.div>
                      </StaggerItem>
                    );
                  })}
                </StaggerList>
              )}
            </div>

            {/* Side Widgets — 1/3 width */}
            <div className="space-y-6">
              {/* Module Progress Ring */}
              <Card className="p-6">
                <CardHeader title="Module Progress" icon="analytics" />
                {widgetLoading ? (
                  <ProgressRingSkeleton />
                ) : (
                  <div className="flex flex-col items-center">
                    <ProgressRing percent={overallProgress} />
                    <p className="text-center text-sm text-slate-500 my-4">
                      AWS Solutions Architect Professional (SAP-C02)
                    </p>
                    <div className="w-full space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Modules Completed</span>
                        <span className="font-bold">14/22</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Study Time (Week)</span>
                        <span className="font-bold">12h 45m</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Current XP</span>
                        <span className="font-bold text-primary">{mockUser.xp.toLocaleString()} XP</span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              {/* Announcements */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <span className="material-symbols-outlined text-xl text-primary">campaign</span>
                    Announcements
                  </h3>
                  <Badge variant="danger">
                    {mockAnnouncements.filter((a) => a.isNew).length} NEW
                  </Badge>
                </div>

                {announcementsLoading ? (
                  <AnnouncementSkeleton count={3} />
                ) : (
                  <div className="space-y-4">
                    {mockAnnouncements.map((ann) => (
                      <div
                        key={ann.id}
                        className={`border-l-2 pl-3 py-1 ${ann.isNew ? "border-primary" : "border-slate-700"}`}
                      >
                        <p className={`text-[10px] font-bold mb-1 ${ann.isNew ? "text-primary" : "text-slate-500"}`}>
                          {formatRelative(ann.createdAt)}
                        </p>
                        <p className="text-sm font-semibold text-slate-200">{ann.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{ann.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  href="/support"
                  className="w-full mt-6 py-2 border border-white/[0.07] rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-800/60 transition-colors flex items-center justify-center"
                >
                  View History
                </Link>
              </Card>
            </div>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
