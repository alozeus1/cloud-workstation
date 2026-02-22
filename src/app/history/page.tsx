"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition } from "@/components/shared/PageTransition";
import { StatusBadge } from "@/components/ui/Badge";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { mockSessionHistory } from "@/lib/mock/fixtures";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { SessionHistoryEntry } from "@/lib/api/types";

const LOG_LINES = [
  "[10:00:01] [INFO]  Terraform init complete",
  "[10:00:03] [INFO]  Creating S3 bucket: cew-lab004-sess-001",
  "[10:00:08] [OK]    Bucket created with versioning enabled",
  "[10:01:22] [INFO]  Lifecycle rule applied",
  "[10:15:44] [INFO]  Validator v001: PASSED",
  "[10:20:11] [INFO]  Validator v002: PASSED",
  "[11:28:00] [INFO]  Session TTL reached — initiating teardown",
  "[11:28:05] [INFO]  Terraform destroy: 4 resources destroyed",
  "[11:28:10] [OK]    Sandbox terminated cleanly",
];

export default function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SessionHistoryEntry | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1300);
    return () => clearTimeout(t);
  }, []);

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-7xl mx-auto p-8 lg:p-10 space-y-6">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Session History</h2>
            <p className="text-slate-500 mt-1">All past sandbox sessions and their logs.</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Sessions", value: mockSessionHistory.length },
              { label: "Completed", value: mockSessionHistory.filter((s) => s.status === "completed").length },
              { label: "Total Cost", value: formatCurrency(mockSessionHistory.reduce((a, s) => a + s.budgetUsed, 0)) },
              { label: "Avg Duration", value: `${Math.round(mockSessionHistory.reduce((a, s) => a + s.durationMinutes, 0) / mockSessionHistory.length)}m` },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-4">
                <p className="text-xl font-extrabold text-slate-100">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-6 overflow-hidden">
            {/* Table */}
            <div className="flex-1 bg-[#161f2b] border border-white/[0.07] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-300">Session Log</h3>
                <span className="text-xs text-slate-500">{mockSessionHistory.length} sessions</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      {["Lab", "Status", "Region", "Started", "Duration", "Cost", "Score"].map((h) => (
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
                      mockSessionHistory.map((session) => (
                        <motion.tr
                          key={session.sessionId}
                          onClick={() => setSelected(session === selected ? null : session)}
                          whileHover={{ backgroundColor: "rgba(255,255,255,0.03)" }}
                          className={`border-b border-white/[0.04] cursor-pointer transition-colors ${
                            selected?.sessionId === session.sessionId ? "bg-primary/5 border-l-2 border-l-primary" : ""
                          }`}
                        >
                          <td className="px-4 py-4">
                            <p className="font-semibold text-slate-200 text-sm">{session.labTitle}</p>
                            <p className="text-[10px] text-slate-600 font-mono mt-0.5">{session.sessionId}</p>
                          </td>
                          <td className="px-4 py-4"><StatusBadge status={session.status} /></td>
                          <td className="px-4 py-4 text-slate-400 text-xs">{session.region}</td>
                          <td className="px-4 py-4 text-slate-400 text-xs">{formatDate(session.startedAt)}</td>
                          <td className="px-4 py-4 text-slate-400 text-xs">{session.durationMinutes}m</td>
                          <td className="px-4 py-4 text-slate-300 text-xs font-mono">{formatCurrency(session.budgetUsed)}</td>
                          <td className="px-4 py-4 text-xs font-bold">
                            {session.score != null ? (
                              <span className={session.score >= 80 ? "text-emerald-400" : "text-amber-400"}>
                                {session.score}%
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Log Drawer */}
            <AnimatePresence>
              {selected && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 320, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="shrink-0 bg-[#0b0f14] border border-white/[0.07] rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2 rounded-full bg-red-500/60" />
                      <div className="size-2 rounded-full bg-yellow-500/60" />
                      <div className="size-2 rounded-full bg-green-500/60" />
                      <span className="ml-2 text-[10px] font-bold text-slate-500 uppercase">Session Logs</span>
                    </div>
                    <button onClick={() => setSelected(null)} className="text-slate-600 hover:text-slate-400">
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  </div>
                  <div className="p-1 border-b border-slate-800 bg-slate-900/50">
                    <p className="terminal text-[10px] text-slate-500 px-3 py-1">{selected.sessionId}</p>
                  </div>
                  <div className="flex-1 p-4 terminal overflow-y-auto space-y-1.5">
                    {LOG_LINES.map((line, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.04 }}
                        className={
                          line.includes("[OK]") ? "text-emerald-400" :
                          line.includes("[INFO]") ? "text-slate-400" :
                          line.includes("[WARN]") ? "text-amber-400" :
                          "text-red-400"
                        }
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
