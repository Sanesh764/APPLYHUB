import React from "react";

const Badge = ({
  children,
  variant = "default", // default, success, warning, danger, info, blue
  size = "md", // sm, md
  className = "",
}) => {
  const baseStyle =
    "inline-flex items-center font-medium rounded-md border tracking-tight select-none";

  const sizeStyles = {
    sm: "text-[11px] px-2 py-0.5 leading-4",
    md: "text-xs px-2.5 py-0.5 leading-4",
  };

  const variants = {
    default: "bg-slate-800/80 text-slate-300 border-slate-700/80",
    blue: "bg-blue-950/60 text-blue-400 border-blue-800/60",
    info: "bg-cyan-950/60 text-cyan-400 border-cyan-800/60",
    success: "bg-emerald-950/60 text-emerald-400 border-emerald-800/60",
    warning: "bg-amber-950/60 text-amber-400 border-amber-800/60",
    danger: "bg-rose-950/60 text-rose-400 border-rose-800/60",
  };

  return (
    <span
      className={`${baseStyle} ${sizeStyles[size] || sizeStyles.md} ${variants[variant] || variants.default} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
