import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Button({ className, variant = "primary", size = "default", ...props }: any) {
  const base = "inline-flex items-center justify-center font-black uppercase tracking-widest transition-colors focus-visible:outline-none focus:ring-1 focus:ring-gold-400 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-white text-black hover:bg-gold-400 hover:text-white",
    secondary: "border border-[#333] text-white hover:border-white",
    ghost: "text-white/70 hover:bg-white/10 hover:text-white",
  };
  const sizes = {
    default: "h-11 px-6 py-3 text-[11px]",
    sm: "h-9 px-4 text-[10px]",
    lg: "h-14 px-8 text-[12px]",
  };
  return <button className={cn(base, variants[variant as keyof typeof variants], sizes[size as keyof typeof sizes], className)} {...props} />;
}
