"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Auth Context — supports NEXT_PUBLIC_AUTH_MODE=mock|saml
// In mock mode: uses mockUser (student) or mockAdminUser (admin) from fixtures.
// In saml mode: reads session from backend JWT cookie via /auth/session API.
// ─────────────────────────────────────────────────────────────────────────────

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { User } from "@/lib/api/types";
import { mockUser, mockAdminUser } from "@/lib/mock/fixtures";

const AUTH_MODE = process.env.NEXT_PUBLIC_AUTH_MODE ?? "mock";
const MOCK_ROLE_KEY = "cew_mock_role";

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  authMode: "mock" | "saml";
  setMockRole: (role: "student" | "admin") => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const authMode = AUTH_MODE as "mock" | "saml";

  useEffect(() => {
    if (authMode === "mock") {
      // Read persisted mock role from localStorage (survives navigation)
      const saved = typeof window !== "undefined" ? localStorage.getItem(MOCK_ROLE_KEY) : null;
      const role = (saved as "student" | "admin") ?? "student";
      setUser(role === "admin" ? mockAdminUser : mockUser);
      setLoading(false);
    } else {
      // SAML mode — fetch session from backend
      fetch("/api/auth/session", { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          setUser(data?.data ?? null);
          setLoading(false);
        })
        .catch(() => {
          setUser(null);
          setLoading(false);
        });
    }
  }, [authMode]);

  function setMockRole(role: "student" | "admin") {
    if (authMode !== "mock") return;
    if (typeof window !== "undefined") localStorage.setItem(MOCK_ROLE_KEY, role);
    setUser(role === "admin" ? mockAdminUser : mockUser);
  }

  function logout() {
    if (authMode === "mock") {
      if (typeof window !== "undefined") localStorage.removeItem(MOCK_ROLE_KEY);
      setUser(null);
    } else {
      fetch("/api/auth/logout", { method: "POST", credentials: "include" }).finally(() => {
        setUser(null);
        window.location.href = "/login";
      });
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        authMode,
        setMockRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
