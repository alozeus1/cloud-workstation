"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/context";

const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? "mock";

export default function LoginPage() {
  const router = useRouter();
  const { setMockRole } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"student" | "admin">("student");

  // Developer mode unlock: click the logo 5 times to reveal role toggle
  const [logoClicks, setLogoClicks] = useState(0);
  const [devMode, setDevMode] = useState(false);

  const handleLogoClick = useCallback(() => {
    setLogoClicks((c) => {
      const next = c + 1;
      if (next >= 5) {
        setDevMode(true);
        return 0;
      }
      return next;
    });
  }, []);

  const handleSSOLogin = () => {
    setLoading(true);
    if (AUTH_MODE === "mock") {
      // Mock mode: set the chosen role and redirect to dashboard
      setMockRole(selectedRole);
      setTimeout(() => router.push("/dashboard"), 1200);
    } else {
      // SAML mode: redirect to IdP-initiated SSO
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/saml/initiate`;
    }
  };

  const handleAdminLogin = () => {
    if (AUTH_MODE === "mock") {
      setLoading(true);
      setMockRole("admin");
      setTimeout(() => router.push("/admin"), 1000);
    }
  };

  return (
    <div className="min-h-screen bg-[#101922] text-slate-100 flex flex-col relative overflow-hidden">
      {/* Grid background */}
      <div className="fixed inset-0 cloud-grid pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-b from-transparent via-[#101922]/50 to-[#101922] pointer-events-none" />

      {/* Ambient glow */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-6 border-b border-white/[0.06]">
        <button
          onClick={handleLogoClick}
          className="flex items-center gap-3 cursor-pointer select-none focus:outline-none"
          aria-label="Platform logo"
        >
          <div className="text-primary">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 48 48">
              <path d="M42.4379 44C42.4379 44 36.0744 33.9038 41.1692 24C46.8624 12.9336 42.2078 4 42.2078 4L7.01134 4C7.01134 4 11.6577 12.932 5.96912 23.9969C0.876273 33.9029 7.27094 44 7.27094 44L42.4379 44Z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold tracking-tight">Cloud Engineering Platform</h2>
        </button>
        <div className="hidden md:flex items-center gap-8">
          <nav className="flex items-center gap-6">
            <Link href="/docs" className="text-sm text-slate-400 hover:text-primary transition-colors">Documentation</Link>
            <Link href="/support" className="text-sm text-slate-400 hover:text-primary transition-colors">Support</Link>
          </nav>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-widest">
            <span className="material-symbols-outlined text-sm">shield</span>
            Secure Access
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
        <motion.div
          className="w-full max-w-[440px]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {/* Login Card */}
          <div className="bg-[#161f2b]/80 border border-white/[0.08] rounded-2xl p-8 md:p-10 glow-effect backdrop-blur-md">
            {/* Card Header */}
            <div className="text-center mb-8">
              <motion.div
                className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-6 border border-primary/20"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.3 }}
              >
                <span className="material-symbols-outlined text-primary text-3xl">lock_open</span>
              </motion.div>
              <h1 className="text-3xl font-bold tracking-tight mb-3">Secure AWS SSO Login</h1>
              <p className="text-slate-400 text-sm leading-relaxed">
                Access your cloud engineering workstation and sandbox environment through single sign-on.
              </p>

              {/* Auth mode indicator */}
              {AUTH_MODE === "mock" && (
                <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  Preview Mode — Mock Data
                </div>
              )}
            </div>

            {/* Developer Mode: Role Toggle (hidden behind 5-click sequence) */}
            <AnimatePresence>
              {devMode && AUTH_MODE === "mock" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                    <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">developer_mode</span>
                      Developer Mode — Select Role
                    </p>
                    <div className="flex gap-2">
                      {(["student", "admin"] as const).map((role) => (
                        <button
                          key={role}
                          onClick={() => setSelectedRole(role)}
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                            selectedRole === role
                              ? "bg-primary text-white"
                              : "bg-white/5 text-slate-400 hover:bg-white/10"
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2">
                      Will sign in as: <span className="text-primary font-bold">{selectedRole === "admin" ? "Dr. Sarah Chen (Admin)" : "Alex Rivera (Student)"}</span>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Buttons */}
            <div className="space-y-4">
              <motion.button
                onClick={handleSSOLogin}
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-3 bg-primary hover:bg-[#0d6acc] text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-6 h-6" viewBox="0 0 256 256" fill="currentColor">
                    <path d="M160,40A88.09,88.09,0,0,0,81.29,88.67,64,64,0,1,0,72,216h88a88,88,0,0,0,0-176Zm0,160H72a48,48,0,0,1,0-96c1.1,0,2.2,0,3.29.11A88,88,0,0,0,72,128a8,8,0,0,0,16,0,72,72,0,1,1,72,72Z" />
                  </svg>
                )}
                <span>
                  {loading
                    ? AUTH_MODE === "mock" ? "Signing in..." : "Redirecting to AWS SSO..."
                    : AUTH_MODE === "mock" ? `Sign in as ${selectedRole === "admin" && devMode ? "Administrator" : "Student"}` : "Sign in with AWS SSO"}
                </span>
              </motion.button>

              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-slate-800" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Authorized Access Only</span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>

              <motion.button
                onClick={handleAdminLogin}
                disabled={loading || AUTH_MODE === "saml"}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 bg-transparent border border-slate-700 hover:border-slate-500 text-slate-300 text-sm font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-lg">admin_panel_settings</span>
                {AUTH_MODE === "mock" ? "Quick Admin Access (Preview)" : "Administrator Login"}
              </motion.button>
            </div>

            {/* Security Footer */}
            <div className="mt-10 pt-8 border-t border-slate-800/60 flex flex-col gap-4 text-center">
              <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <span className="material-symbols-outlined text-sm">verified_user</span>
                <span>End-to-end encrypted session</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-tight">
                By signing in, you agree to our{" "}
                <a href="#" className="text-primary hover:underline">Acceptable Use Policy</a>
                {" "}for sandbox environments.
              </p>
            </div>
          </div>

          {/* Dev hint (only in mock mode) */}
          {AUTH_MODE === "mock" && !devMode && (
            <p className="mt-4 text-center text-[10px] text-slate-700 select-none">
              Tip: Click the logo 5× to unlock developer mode
            </p>
          )}

          {/* Help Links */}
          <div className="mt-6 flex justify-between px-2">
            <a href="#" className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">help_outline</span>
              Trouble signing in?
            </a>
            <a href="#" className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1.5">
              System Status
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            </a>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">
            © 2026 Cloud Engineering Platform. All Rights Reserved.
          </div>
          <div className="flex items-center gap-8">
            {["Privacy", "Terms", "Cookie Policy"].map((link) => (
              <a key={link} href="#" className="text-xs text-slate-500 hover:text-primary transition-colors">{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
