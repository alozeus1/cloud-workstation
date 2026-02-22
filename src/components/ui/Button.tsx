"use client";

import { cn } from "@/lib/utils";
import React from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: string;
  iconEnd?: string;
}

const variantStyles: Record<Variant, string> = {
  primary:   "bg-[#137fec] hover:bg-[#0d6acc] text-white shadow-lg active:scale-[0.97]",
  secondary: "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 active:scale-[0.97]",
  danger:    "bg-red-600 hover:bg-red-700 text-white shadow-lg active:scale-[0.97]",
  ghost:     "bg-transparent hover:bg-slate-800 text-slate-300 hover:text-white active:scale-[0.97]",
  outline:   "bg-transparent border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white active:scale-[0.97]",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "px-4 py-2.5 text-sm gap-2 rounded-lg",
  lg: "px-6 py-3.5 text-sm gap-2.5 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconEnd,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-bold transition-all duration-150",
        variantStyles[variant],
        sizeStyles[size],
        (disabled || loading) && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon ? (
        <span className="material-symbols-outlined text-[18px]">{icon}</span>
      ) : null}
      {children}
      {iconEnd && !loading && (
        <span className="material-symbols-outlined text-[18px]">{iconEnd}</span>
      )}
    </button>
  );
}
