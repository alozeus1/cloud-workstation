"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/api/types";
import { mockAnnouncements } from "@/lib/mock/fixtures";

interface TopNavProps {
  user: User | null;
}

export function TopNav({ user }: TopNavProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const newCount = mockAnnouncements.filter((a) => a.isNew).length;

  return (
    <header className="flex items-center justify-between h-16 px-6 border-b border-white/[0.07] bg-[#101922]/80 backdrop-blur-md sticky top-0 z-50">
      {/* Logo + Search */}
      <div className="flex items-center gap-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-primary">
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 48 48">
            <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" />
          </svg>
          <h1 className="text-base font-bold tracking-tight text-slate-100">Cloud Academy</h1>
        </Link>

        <div className="hidden md:flex items-center relative group">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">search</span>
          <input
            className="w-72 h-9 pl-9 pr-4 bg-slate-800/60 border border-white/[0.07] rounded-lg focus:outline-none focus:ring-1 focus:ring-primary/50 text-sm placeholder:text-slate-500 text-slate-200 transition-all"
            placeholder="Search labs, docs, or resources..."
            type="text"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* Sandbox Status */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Sandbox Ready
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-xl">notifications</span>
            {newCount > 0 && (
              <span className="absolute top-1.5 right-1.5 size-2 bg-primary rounded-full border-2 border-[#101922]" />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 bg-[#161f2b] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-200">Announcements</span>
                  <span className="px-1.5 py-0.5 bg-primary text-white text-[10px] font-bold rounded-full">{newCount} new</span>
                </div>
                <div className="divide-y divide-white/[0.04] max-h-72 overflow-y-auto">
                  {mockAnnouncements.map((ann) => (
                    <div key={ann.id} className="px-4 py-3 hover:bg-slate-800/40 transition-colors">
                      <div className={cn(
                        "w-full border-l-2 pl-3",
                        ann.isNew ? "border-primary" : "border-slate-700"
                      )}>
                        <p className={cn("text-[10px] font-bold mb-0.5", ann.isNew ? "text-primary" : "text-slate-500")}>
                          {ann.isNew ? "New" : "Earlier"}
                        </p>
                        <p className="text-xs font-semibold text-slate-200">{ann.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{ann.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Help */}
        <Link
          href="/support"
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <span className="material-symbols-outlined text-xl">help</span>
        </Link>

        <div className="h-6 w-px bg-white/[0.08] mx-1" />

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className="flex items-center gap-3 pl-2 hover:opacity-80 transition-opacity"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-200 leading-none">{user?.name ?? "Loading..."}</p>
              <p className="text-xs text-slate-500 mt-0.5 capitalize">{user?.role ?? "student"} · {user?.cohort}</p>
            </div>
            <div className="size-9 rounded-full bg-primary/20 border-2 border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
              {user?.name?.charAt(0) ?? "?"}
            </div>
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 bg-[#161f2b] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-white/[0.06]">
                  <p className="font-semibold text-sm text-slate-200">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <div className="p-1">
                  {[
                    { label: "Profile", icon: "person", href: "/achievements" },
                    { label: "Settings", icon: "settings", href: "#" },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-[17px] text-slate-500">{item.icon}</span>
                      {item.label}
                    </Link>
                  ))}
                  <hr className="my-1 border-white/[0.06]" />
                  <Link
                    href="/login"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[17px]">logout</span>
                    Sign Out
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
