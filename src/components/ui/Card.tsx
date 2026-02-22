"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  as?: "div" | "article" | "section";
}

export function Card({ children, className, hover = false, glow = false, as: Tag = "div" }: CardProps) {
  const base = cn(
    "bg-[#161f2b] border border-white/[0.07] rounded-xl",
    glow && "glow-effect",
    className
  );

  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -2, boxShadow: "0 8px 30px rgba(0,0,0,0.3)" }}
        transition={{ duration: 0.2 }}
        className={cn(base, "transition-colors hover:border-primary/30 cursor-pointer")}
      >
        {children}
      </motion.div>
    );
  }

  return <Tag className={base}>{children}</Tag>;
}

interface CardHeaderProps {
  title: string;
  icon?: string;
  iconColor?: string;
  action?: React.ReactNode;
  className?: string;
}

export function CardHeader({ title, icon, iconColor = "text-primary", action, className }: CardHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      <h3 className="font-bold text-slate-100 flex items-center gap-2">
        {icon && (
          <span className={cn("material-symbols-outlined text-xl", iconColor)}>{icon}</span>
        )}
        {title}
      </h3>
      {action}
    </div>
  );
}
