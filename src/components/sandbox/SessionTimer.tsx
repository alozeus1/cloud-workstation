"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/utils";

interface SessionTimerProps {
  totalSeconds: number;
  compact?: boolean;
  onExpire?: () => void;
  className?: string;
}

export function SessionTimer({ totalSeconds, compact = false, onExpire, className }: SessionTimerProps) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const isCritical = remaining < 600; // < 10 min

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.();
      return;
    }
    const t = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [remaining, onExpire]);

  const { h, m, s } = formatDuration(remaining);

  if (compact) {
    return (
      <div className={cn("flex flex-col items-center", className)}>
        <p className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-[0.2em]">Session Timer</p>
        <motion.div
          className="flex gap-2"
          animate={isCritical ? { opacity: [1, 0.6, 1] } : {}}
          transition={isCritical ? { duration: 1.5, repeat: Infinity } : {}}
        >
          {[
            { value: h, label: "hrs" },
            { sep: true },
            { value: m, label: "min" },
            { sep: true },
            { value: s, label: "sec" },
          ].map((item, i) =>
            "sep" in item ? (
              <div key={i} className={cn("text-2xl font-bold self-center mb-4", isCritical ? "text-red-500" : "text-slate-700")}>:</div>
            ) : (
              <div key={i} className={cn(
                "px-4 py-3 rounded-xl border",
                isCritical
                  ? "bg-red-500/10 border-red-500/30"
                  : "bg-slate-800 border-slate-700"
              )}>
                <p className={cn("text-3xl font-mono font-bold leading-none tabular-nums", isCritical ? "text-red-400" : "text-white")}>
                  {item.value}
                </p>
                <p className="text-[10px] text-center text-slate-500 mt-1 uppercase">{item.label}</p>
              </div>
            )
          )}
        </motion.div>
      </div>
    );
  }

  // Full-size timer (sandbox page)
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <p className="text-slate-500 font-bold text-sm tracking-widest uppercase mb-6">
        Time Remaining in Session
      </p>
      <motion.div
        className="flex gap-4 md:gap-8"
        animate={isCritical ? { opacity: [1, 0.65, 1] } : {}}
        transition={isCritical ? { duration: 1.5, repeat: Infinity } : {}}
      >
        {[
          { value: h, label: "Hours" },
          { sep: true },
          { value: m, label: "Minutes" },
          { sep: true },
          { value: s, label: "Seconds" },
        ].map((item, i) =>
          "sep" in item ? (
            <div key={i} className={cn(
              "flex flex-col items-center justify-center pb-8 text-4xl font-black animate-pulse",
              isCritical ? "text-red-500" : "text-primary"
            )}>:</div>
          ) : (
            <div key={i} className="flex flex-col items-center">
              <div className={cn(
                "w-24 h-28 md:w-32 md:h-36 rounded-2xl flex items-center justify-center border shadow-inner",
                isCritical
                  ? "bg-red-500/10 border-red-500/30"
                  : "bg-slate-800 border-slate-700"
              )}>
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={item.value}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 10, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      "text-4xl md:text-6xl font-black tabular-nums",
                      isCritical ? "text-red-400" : "text-white"
                    )}
                  >
                    {item.value}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="mt-3 text-xs font-bold text-slate-500 uppercase">{item.label}</span>
            </div>
          )
        )}
      </motion.div>

      {/* Progress bar */}
      <div className="mt-10 w-full max-w-md bg-slate-800 h-1.5 rounded-full overflow-hidden">
        <motion.div
          className={cn("h-full rounded-full", isCritical ? "bg-red-500" : "bg-primary")}
          style={{ boxShadow: isCritical ? "0 0 10px rgba(239,68,68,0.5)" : "0 0 10px rgba(19,127,236,0.5)" }}
          initial={{ width: "100%" }}
          animate={{ width: `${(remaining / totalSeconds) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {isCritical && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-xs text-red-400 font-semibold"
        >
          ⚠ Session expiring soon — save your work!
        </motion.p>
      )}
    </div>
  );
}
