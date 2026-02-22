"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition, StaggerList, StaggerItem } from "@/components/shared/PageTransition";
import { BadgeGridSkeleton } from "@/components/ui/Skeleton";
import { mockBadges, mockAchievements, mockUser } from "@/lib/mock/fixtures";
import { formatDate } from "@/lib/utils";
import type { BadgeRarity } from "@/lib/api/types";

const rarityConfig: Record<BadgeRarity, { label: string; gradient: string; border: string; text: string }> = {
  legendary: {
    label: "Legendary",
    gradient: "from-amber-500/20 to-red-500/20",
    border: "border-amber-500/30",
    text: "text-amber-400",
  },
  rare: {
    label: "Rare",
    gradient: "from-blue-500/20 to-purple-500/20",
    border: "border-blue-500/30",
    text: "text-blue-400",
  },
  common: {
    label: "Common",
    gradient: "from-slate-700/20 to-slate-800/20",
    border: "border-white/[0.08]",
    text: "text-slate-400",
  },
};

export default function AchievementsPage() {
  const [loading, setLoading] = useState(true);
  const [activeRarity, setActiveRarity] = useState("all");

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  const filtered = mockBadges.filter(
    (b) => activeRarity === "all" || b.rarity === activeRarity
  );

  const unlockedCount = mockBadges.filter((b) => b.unlocked).length;
  const totalCount = mockBadges.length;

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-5xl mx-auto p-8 lg:p-10 space-y-8">
          {/* Profile Hero */}
          <motion.div
            className="relative overflow-hidden rounded-2xl bg-[#0d1621] border border-white/[0.07] p-8"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Avatar */}
              <div className="size-24 rounded-2xl bg-primary/20 border-2 border-primary/30 flex items-center justify-center text-primary text-4xl font-black shrink-0">
                {mockUser.name.charAt(0)}
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-2xl font-extrabold text-slate-100">{mockUser.name}</h2>
                <p className="text-slate-400 text-sm mt-1">{mockUser.email} · Cohort {mockUser.cohort}</p>
                <div className="flex flex-wrap gap-3 mt-4 justify-center sm:justify-start">
                  <div className="flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-lg text-sm">
                    <span className="material-symbols-outlined text-yellow-400 text-lg">bolt</span>
                    <span className="font-bold text-slate-200">{mockUser.xp.toLocaleString()} XP</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-lg text-sm">
                    <span className="material-symbols-outlined text-primary text-lg">military_tech</span>
                    <span className="font-bold text-slate-200">Level {mockUser.level}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-800/60 px-4 py-2 rounded-lg text-sm">
                    <span className="material-symbols-outlined text-amber-400 text-lg">emoji_events</span>
                    <span className="font-bold text-slate-200">{unlockedCount}/{totalCount} Badges</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Badge Filters */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Badges & Achievements</h3>
              <div className="flex gap-2">
                {["all", "legendary", "rare", "common"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setActiveRarity(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                      activeRarity === r
                        ? "bg-primary text-white"
                        : "bg-[#161f2b] text-slate-400 hover:text-slate-200 border border-white/[0.07]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <BadgeGridSkeleton count={8} />
            ) : (
              <StaggerList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filtered.map((badge) => {
                  const config = rarityConfig[badge.rarity];
                  return (
                    <StaggerItem key={badge.id}>
                      <motion.div
                        whileHover={badge.unlocked ? { y: -3, scale: 1.02 } : {}}
                        className={`relative border rounded-xl p-5 flex flex-col items-center text-center transition-all ${
                          badge.unlocked
                            ? `bg-gradient-to-br ${config.gradient} ${config.border}`
                            : "bg-[#161f2b] border-white/[0.04] opacity-40 grayscale"
                        }`}
                      >
                        {badge.unlocked && badge.rarity !== "common" && (
                          <div className={`absolute top-3 right-3 text-[9px] font-black uppercase ${config.text}`}>
                            {config.label}
                          </div>
                        )}
                        <div className={`size-14 rounded-full flex items-center justify-center mb-3 ${
                          badge.unlocked ? "bg-white/10" : "bg-slate-800"
                        }`}>
                          <span className={`material-symbols-outlined text-3xl ${badge.unlocked ? config.text : "text-slate-700"}`}>
                            {badge.icon}
                          </span>
                        </div>
                        <h4 className={`font-bold text-sm mb-1 ${badge.unlocked ? "text-slate-100" : "text-slate-600"}`}>
                          {badge.name}
                        </h4>
                        <p className={`text-[10px] leading-relaxed ${badge.unlocked ? "text-slate-400" : "text-slate-700"}`}>
                          {badge.description}
                        </p>
                        {badge.awardedAt && (
                          <p className="text-[9px] text-slate-600 mt-2">{formatDate(badge.awardedAt)}</p>
                        )}
                        {!badge.unlocked && (
                          <span className="material-symbols-outlined text-slate-700 text-lg mt-2">lock</span>
                        )}
                      </motion.div>
                    </StaggerItem>
                  );
                })}
              </StaggerList>
            )}
          </div>

          {/* Recent Achievements */}
          <div>
            <h3 className="font-bold text-xl mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {mockAchievements.map((ach) => (
                <motion.div
                  key={ach.id}
                  whileHover={{ x: 2 }}
                  className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="size-10 rounded-xl bg-yellow-500/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-yellow-400 text-xl">emoji_events</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-slate-100">{ach.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{ach.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-yellow-400">+{ach.xpReward} XP</p>
                    <p className="text-[10px] text-slate-600">{formatDate(ach.completedAt)}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
