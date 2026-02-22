"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

interface ErrorStateProps {
  onRetry?: () => void;
}

// ─── Provision Failed ─────────────────────────────────────────────────────

export function ProvisionFailedState({ onRetry }: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#161f2b] border border-red-500/20 rounded-2xl p-8 flex flex-col items-center text-center gap-5 max-w-md mx-auto"
    >
      <div className="size-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
        <span className="material-symbols-outlined text-red-500 text-4xl">error</span>
      </div>
      <div>
        <h3 className="text-lg font-bold text-slate-100 mb-2">Provisioning Failed</h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          Your sandbox environment could not be provisioned. The Terraform apply failed. Your budget has not been charged.
        </p>
        <p className="font-mono text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg mt-3 border border-red-500/20">
          Error: failed to create resource: AccessDeniedException
        </p>
      </div>
      <div className="flex gap-3 w-full">
        {onRetry && <Button variant="secondary" icon="refresh" onClick={onRetry} className="flex-1">Retry</Button>}
        <Link href="/support" className="flex-1">
          <Button variant="outline" icon="forum" className="w-full">Contact Support</Button>
        </Link>
      </div>
    </motion.div>
  );
}

// ─── Session Expired ──────────────────────────────────────────────────────

export function SessionExpiredState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <div className="bg-[#161f2b] border border-amber-500/20 rounded-2xl p-8 max-w-md w-full text-center space-y-5">
        <div className="size-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-amber-500 text-4xl">timer_off</span>
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-100 mb-2">Session Expired</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your sandbox session has expired and all resources have been automatically terminated. Your progress has been saved.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard" className="flex-1">
            <Button variant="secondary" className="w-full">Back to Dashboard</Button>
          </Link>
          <Link href="/sandbox" className="flex-1">
            <Button className="w-full" icon="rocket_launch">Start New Session</Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Budget Exceeded ──────────────────────────────────────────────────────

export function BudgetExceededState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#161f2b] border border-red-500/30 rounded-2xl p-8 flex flex-col items-center text-center gap-5 max-w-md mx-auto"
    >
      <div className="size-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
        <span className="material-symbols-outlined text-red-500 text-4xl">savings</span>
      </div>
      <div>
        <h3 className="text-lg font-bold text-slate-100 mb-2">Budget Cap Reached</h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          Your sandbox has reached the maximum spend limit of <strong className="text-red-400">$5.00 USD</strong>. The environment has been automatically terminated.
        </p>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
        <div className="bg-red-500 h-full w-full" />
      </div>
      <p className="text-xs text-red-400 font-semibold">$5.00 / $5.00 — 100% consumed</p>
      <Link href="/support">
        <Button icon="forum">Request Budget Extension</Button>
      </Link>
    </motion.div>
  );
}

// ─── Permission Denied ────────────────────────────────────────────────────

export function PermissionDeniedState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center text-center gap-5 py-20 max-w-sm mx-auto"
    >
      <div className="size-20 rounded-full bg-slate-800 flex items-center justify-center">
        <span className="material-symbols-outlined text-slate-600 text-5xl">lock</span>
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-200 mb-2">Access Denied</h3>
        <p className="text-sm text-slate-500 leading-relaxed">
          You don&apos;t have permission to access this resource. Contact your instructor to request access.
        </p>
      </div>
      <Link href="/dashboard">
        <Button variant="secondary">Back to Dashboard</Button>
      </Link>
    </motion.div>
  );
}

// ─── No Labs Assigned ─────────────────────────────────────────────────────

export function NoLabsState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center text-center gap-5 py-20 max-w-sm mx-auto"
    >
      <div className="size-20 rounded-2xl bg-slate-800 flex items-center justify-center">
        <span className="material-symbols-outlined text-slate-600 text-5xl">science_off</span>
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-200 mb-2">No Labs Assigned</h3>
        <p className="text-sm text-slate-500 leading-relaxed">
          Your instructor hasn&apos;t assigned any labs to your cohort yet. Check back later or contact your instructor.
        </p>
      </div>
      <Link href="/support">
        <Button variant="secondary" icon="forum">Contact Instructor</Button>
      </Link>
    </motion.div>
  );
}
