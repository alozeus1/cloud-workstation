"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition, StaggerList, StaggerItem } from "@/components/shared/PageTransition";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { KPICardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { mockAdminKPIs, mockAdminStudents } from "@/lib/mock/fixtures";
import { formatRelative, formatCurrency } from "@/lib/utils";

const statusDot: Record<string, string> = {
  active: "bg-emerald-500",
  idle: "bg-amber-500",
  offline: "bg-slate-600",
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [killSwitchOpen, setKillSwitchOpen] = useState(false);
  const [killing, setKilling] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100);
    return () => clearTimeout(t);
  }, []);

  const handleKillAll = () => {
    setKilling(true);
    setKillSwitchOpen(false);
    setTimeout(() => setKilling(false), 3000);
  };

  const kpis = [
    { label: "Active Sessions", value: mockAdminKPIs.activeSessions, icon: "terminal", color: "text-primary", trend: "+2" },
    { label: "Total Students", value: mockAdminKPIs.totalStudents, icon: "group", color: "text-purple-400", trend: null },
    { label: "Labs Today", value: mockAdminKPIs.labsCompletedToday, icon: "check_circle", color: "text-emerald-400", trend: "+3" },
    { label: "Total Spend", value: formatCurrency(mockAdminKPIs.totalSpendUsd), icon: "payments", color: "text-amber-400", trend: null },
  ];

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-7xl mx-auto p-8 lg:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-red-500/15 text-red-400 text-[10px] font-bold rounded border border-red-500/20 uppercase">
                  Admin
                </span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight">Instructor Overview</h2>
              <p className="text-slate-500 mt-1">Cohort S12 · Real-time sandbox management</p>
            </div>

            <Button
              variant="danger"
              icon="power_settings_new"
              onClick={() => setKillSwitchOpen(true)}
              loading={killing}
              className="self-start sm:self-auto"
            >
              {killing ? "Terminating All..." : "Global Kill Switch"}
            </Button>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
            ) : (
              <StaggerList className="contents">
                {kpis.map((kpi) => (
                  <StaggerItem key={kpi.label}>
                    <motion.div
                      whileHover={{ y: -2 }}
                      className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-6"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs text-slate-500 font-medium">{kpi.label}</p>
                        <div className="size-9 rounded-lg bg-slate-800 flex items-center justify-center">
                          <span className={`material-symbols-outlined text-xl ${kpi.color}`}>{kpi.icon}</span>
                        </div>
                      </div>
                      <p className="text-2xl font-extrabold text-slate-100">{kpi.value}</p>
                      {kpi.trend && (
                        <p className="text-xs text-emerald-400 font-semibold mt-1">{kpi.trend} from yesterday</p>
                      )}
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerList>
            )}
          </div>

          {/* Spend Chart (placeholder) */}
          <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">trending_up</span>
                Spend Trend (Last 7 Days)
              </h3>
              <span className="text-xs text-slate-500">Updated 2min ago</span>
            </div>
            <div className="flex items-end gap-3 h-24">
              {[2.1, 3.4, 1.8, 4.2, 3.9, 5.1, 2.8].map((v, i) => (
                <motion.div
                  key={i}
                  className="flex-1 bg-primary/20 rounded-t-lg border-t-2 border-primary/50 relative group cursor-default"
                  initial={{ height: 0 }}
                  animate={{ height: `${(v / 6) * 100}%` }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                >
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/[0.08] px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ${v.toFixed(2)}
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="flex gap-3 mt-2">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d} className="flex-1 text-center text-[10px] text-slate-600">{d}</div>
              ))}
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">group</span>
                Student Sessions
              </h3>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-slate-500">{mockAdminStudents.filter((s) => s.status === "active").length} active</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {["Student", "Status", "Active Sessions", "Labs Done", "Spend", "Last Active", "Actions"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableSkeleton rows={5} cols={7} />
                  ) : (
                    mockAdminStudents.map((student) => (
                      <motion.tr
                        key={student.userId}
                        whileHover={{ backgroundColor: "rgba(255,255,255,0.02)" }}
                        className="border-b border-white/[0.04]"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative size-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                              {student.name.charAt(0)}
                              <span className={`absolute bottom-0 right-0 size-2 rounded-full border border-[#161f2b] ${statusDot[student.status]}`} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-200 text-sm">{student.name}</p>
                              <p className="text-[10px] text-slate-600">{student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={student.status} />
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className={`text-sm font-bold ${student.activeSessions > 0 ? "text-primary" : "text-slate-600"}`}>
                            {student.activeSessions}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-400 text-sm">{student.labsCompleted}</td>
                        <td className="px-4 py-4 font-mono text-sm text-slate-300">{formatCurrency(student.totalSpend)}</td>
                        <td className="px-4 py-4 text-xs text-slate-500">{formatRelative(student.lastActive)}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors">
                              View
                            </button>
                            {student.activeSessions > 0 && (
                              <button className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold rounded-lg transition-colors border border-red-500/20">
                                Kill
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Global Kill Switch Modal */}
        <AnimatePresence>
          {killSwitchOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="bg-[#161f2b] border border-red-500/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
              >
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="size-16 rounded-full bg-red-500/15 flex items-center justify-center">
                    <span className="material-symbols-outlined text-red-500 text-4xl">power_settings_new</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-100">Global Kill Switch</h3>
                    <p className="text-slate-400 text-sm mt-2">
                      This will immediately terminate <strong className="text-red-400">{mockAdminKPIs.activeSessions} active sandbox sessions</strong> across all students in Cohort S12. This action cannot be undone.
                    </p>
                  </div>
                  <div className="flex gap-3 w-full">
                    <button
                      onClick={() => setKillSwitchOpen(false)}
                      className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleKillAll}
                      className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-600/20"
                    >
                      Confirm — Kill All
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </PageTransition>
    </AppShell>
  );
}
