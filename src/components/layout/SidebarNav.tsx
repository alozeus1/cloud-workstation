"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/api/types";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string | number;
}

const mainNav: NavItem[] = [
  { label: "Dashboard",    href: "/dashboard",     icon: "dashboard" },
  { label: "My Labs",      href: "/labs",          icon: "science" },
  { label: "Sandbox",      href: "/sandbox",       icon: "terminal" },
  { label: "Progress",     href: "/progress",      icon: "insights" },
  { label: "Achievements", href: "/achievements",  icon: "emoji_events" },
  { label: "History",      href: "/history",       icon: "history" },
];

const resourceNav: NavItem[] = [
  { label: "Documentation", href: "/docs",    icon: "menu_book" },
  { label: "Support",       href: "/support", icon: "forum" },
];

const adminNav: NavItem[] = [
  { label: "Admin",  href: "/admin",  icon: "admin_panel_settings" },
];

interface SidebarNavProps {
  user: User | null;
  className?: string;
}

export function SidebarNav({ user, className }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <aside className={cn(
      "w-64 border-r border-white/[0.07] flex flex-col bg-[#101922] shrink-0",
      className
    )}>
      <nav className="flex-1 py-6 px-3 space-y-0.5 overflow-y-auto">
        {/* Main Navigation */}
        {mainNav.map((item) => (
          <NavLink key={item.href} item={item} active={pathname === item.href} />
        ))}

        {/* Resources Section */}
        <div className="pt-8 pb-2 px-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Resources</p>
        </div>
        {resourceNav.map((item) => (
          <NavLink key={item.href} item={item} active={pathname === item.href} />
        ))}

        {/* Admin Section */}
        {(user?.role === "admin" || user?.role === "instructor") && (
          <>
            <div className="pt-8 pb-2 px-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Admin</p>
            </div>
            {adminNav.map((item) => (
              <NavLink key={item.href} item={item} active={pathname === item.href} />
            ))}
          </>
        )}
      </nav>

      {/* XP / Level Widget */}
      <div className="p-4 m-3 mt-0 rounded-xl bg-slate-900/60 border border-white/[0.05]">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-500">Cloud Rank</p>
          <span className="text-xs font-bold text-primary">LVL {user?.level ?? "—"}</span>
        </div>
        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${user ? Math.round((user.xp / (user.xp + user.xpToNextLevel)) * 100) : 0}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </div>
        <p className="text-[10px] text-slate-500 mt-2 text-center">
          {user?.xpToNextLevel ?? "—"} XP to Next Level
        </p>
      </div>
    </aside>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative",
        active
          ? "sidebar-item-active"
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
      )}
    >
      {active && (
        <motion.div
          layoutId="sidebar-active-pill"
          className="absolute inset-0 rounded-lg"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      <span className={cn(
        "material-symbols-outlined text-xl z-10",
        active ? "text-primary" : "text-slate-500"
      )}>
        {item.icon}
      </span>
      <span className="z-10">{item.label}</span>
      {item.badge !== undefined && (
        <span className="ml-auto z-10 px-1.5 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold">
          {item.badge}
        </span>
      )}
    </Link>
  );
}
