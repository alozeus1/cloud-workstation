"use client";

import { SidebarNav } from "./SidebarNav";
import { TopNav } from "./TopNav";
import { useAuth } from "@/lib/auth/context";
import { mockUser } from "@/lib/mock/fixtures";

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * AppShell — wraps all authenticated pages.
 * Uses AuthContext: mock mode returns mockUser/mockAdminUser automatically.
 * RUNBOOK: In saml mode, user is populated from /auth/session JWT response.
 */
export function AppShell({ children }: AppShellProps) {
  const { user } = useAuth();
  // Fallback to mockUser during initial load to prevent layout flash
  const resolvedUser = user ?? mockUser;

  return (
    <div className="min-h-screen bg-[#101922] text-slate-100 flex flex-col">
      <TopNav user={resolvedUser} />
      <div className="flex flex-1 overflow-hidden">
        <SidebarNav user={resolvedUser} className="hidden md:flex" />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      {/* Footer Status Bar */}
      <footer className="h-9 border-t border-white/[0.06] flex items-center justify-between px-6 bg-[#101922]/80 text-[10px] font-bold text-slate-500 uppercase tracking-widest shrink-0">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            System Operational
          </span>
          <span>API V2.4.0</span>
        </div>
        <span>© 2026 Cloud Engineering Workstation</span>
      </footer>
    </div>
  );
}
