"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition } from "@/components/shared/PageTransition";
import { SessionTimer } from "@/components/sandbox/SessionTimer";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { LogSkeleton } from "@/components/ui/Skeleton";
import { mockSandboxSession } from "@/lib/mock/fixtures";
import { useProvisioningSimulator } from "@/hooks/useRealtime";
import { formatCurrency } from "@/lib/utils";
import type { ProvisioningLogEntry } from "@/lib/api/types";

const LOG_COLORS: Record<string, string> = {
  success: "text-emerald-400",
  info:    "text-blue-400",
  warning: "text-amber-400",
  error:   "text-red-400",
};

export default function SandboxPage() {
  const session = mockSandboxSession;
  const ttlSeconds = Math.max(0, Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000));
  const budgetPct = (session.budgetUsed / session.budgetLimit) * 100;

  const [log, setLog] = useState<ProvisioningLogEntry[]>([]);
  const [logLoading, setLogLoading] = useState(true);
  const [terminating, setTerminating] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setLog(session.provisioningLog);
      setLogLoading(false);
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  const handleTerminate = () => {
    if (!confirm("Are you sure you want to terminate this sandbox? All resources will be deleted.")) return;
    setTerminating(true);
    setTimeout(() => setTerminating(false), 3000);
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <StatusBadge status={session.status} />
                <span className="text-slate-400 text-sm">•</span>
                <span className="text-slate-500 text-sm font-mono">Session ID: {session.sessionId}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight">
                {session.labTitle}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-lg border border-white/[0.07] text-sm font-mono text-slate-400">
                  <span className="material-symbols-outlined text-sm">key</span>
                  Account: {session.accountId}
                </div>
                <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-lg border border-white/[0.07] text-sm text-slate-400">
                  <span className="material-symbols-outlined text-sm">public</span>
                  {session.region}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" icon="refresh">Reset Environment</Button>
              <Button variant="danger" icon="stop_circle" loading={terminating} onClick={handleTerminate}>
                Terminate Sandbox
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Timer + Guardrails */}
            <div className="lg:col-span-8 space-y-8">
              {/* Session Timer */}
              <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-8 flex flex-col items-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 pointer-events-none cloud-grid" />
                <div className="relative z-10 w-full">
                  <SessionTimer totalSeconds={ttlSeconds > 0 ? ttlSeconds : 3600 + 24 * 60 + 45} />
                </div>
              </div>

              {/* Budget + Policy */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Budget */}
                <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-emerald-500 text-xl">payments</span>
                      </div>
                      <h3 className="font-bold text-slate-100">Budget Guardrail</h3>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      budgetPct > 80 ? "text-red-400 bg-red-400/10" : "text-emerald-400 bg-emerald-400/10"
                    }`}>
                      {budgetPct > 80 ? "WARNING" : "SECURE"}
                    </span>
                  </div>
                  <div className="mb-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-slate-100">{formatCurrency(session.budgetUsed)}</span>
                      <span className="text-slate-500 text-sm font-medium">/ {formatCurrency(session.budgetLimit)} Limit</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full mb-2 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${budgetPct > 80 ? "bg-red-500" : "bg-emerald-500"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${budgetPct}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    {budgetPct.toFixed(1)}% of your total sandbox allowance consumed.
                  </p>
                </div>

                {/* Policy Status */}
                <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-xl">shield_person</span>
                      </div>
                      <h3 className="font-bold text-slate-100">Policy Status</h3>
                    </div>
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">ACTIVE</span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Applied Policy</p>
                      <p className="text-sm font-semibold text-slate-200 mt-1">Restricted Free Tier Services Only</p>
                    </div>
                    <div className="flex flex-col gap-2 text-xs">
                      {[
                        { label: "EC2 (t2.micro)", allowed: true },
                        { label: "S3 (Standard)", allowed: true },
                        { label: "RDS (Aurora)", allowed: false },
                      ].map((svc) => (
                        <div key={svc.label} className={`flex items-center gap-1.5 font-medium ${svc.allowed ? "text-emerald-400" : "text-red-400/50 line-through"}`}>
                          <span className="material-symbols-outlined text-sm">{svc.allowed ? "check_circle" : "cancel"}</span>
                          {svc.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Details + Log */}
            <div className="lg:col-span-4 space-y-6">
              {/* Environment Details */}
              <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-white/[0.06] bg-slate-800/50">
                  <h3 className="font-bold text-slate-100 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">info</span>
                    Environment Details
                  </h3>
                </div>
                <div className="p-5 space-y-5">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">IAM Role ARN</label>
                    <div className="flex items-center justify-between p-2 rounded bg-slate-800 border border-slate-700">
                      <span className="text-xs font-mono text-slate-400 truncate">{session.iamRoleArn}</span>
                      <button
                        onClick={() => navigator.clipboard?.writeText(session.iamRoleArn ?? "")}
                        className="text-primary hover:text-primary/80 ml-2 shrink-0"
                      >
                        <span className="material-symbols-outlined text-sm">content_copy</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">CloudShell Access</label>
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      <span className="text-sm font-medium text-slate-200">Enabled — Terminal Ready</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/[0.06]">
                    <a
                      href={session.consoleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 rounded-lg bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#0d6acc] transition-all shadow-lg shadow-primary/20"
                    >
                      <span className="material-symbols-outlined text-lg">terminal</span>
                      Launch AWS Console
                    </a>
                  </div>
                </div>
              </div>

              {/* Provisioning Log */}
              <div className="bg-[#0b0f14] border border-white/[0.07] rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="size-2 rounded-full bg-red-500/60" />
                    <div className="size-2 rounded-full bg-yellow-500/60" />
                    <div className="size-2 rounded-full bg-green-500/60" />
                    <span className="ml-2 text-[10px] font-bold text-slate-500 uppercase">Provisioning Log</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-600">v1.0.4-stable</span>
                </div>
                <div className="p-4 terminal h-52 overflow-y-auto space-y-1.5">
                  {logLoading ? (
                    <LogSkeleton lines={6} />
                  ) : (
                    <>
                      {log.map((entry, i) => (
                        <motion.p
                          key={i}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className={LOG_COLORS[entry.level] ?? "text-slate-400"}
                        >
                          [{entry.timestamp}] {entry.message}
                        </motion.p>
                      ))}
                      <div className="flex items-center gap-1">
                        <motion.span
                          className="text-primary"
                          animate={{ opacity: [1, 0, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          _
                        </motion.span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Quick Help */}
              <div className="p-4 rounded-xl border border-dashed border-slate-700 bg-transparent">
                <h4 className="text-sm font-bold text-slate-200 mb-2">Need Help?</h4>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                  If you encounter issues with resource creation, please ensure you are following the lab documentation.
                </p>
                <Link href="/docs" className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
                  View Lab Guide <span className="material-symbols-outlined text-xs">open_in_new</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
