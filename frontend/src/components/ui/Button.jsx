import React from "react";
import { Loader2 } from "lucide-react";

const Button = ({
  children,
  type = "button",
  variant = "primary", // primary, secondary, outline, ghost, danger, glass
  size = "md", // sm, md, lg
  loading = false,
  disabled = false,
  onClick,
  className = "",
  iconBefore,
  iconAfter,
  ...props
}) => {
  const baseStyle =
    "inline-flex items-center justify-center font-medium tracking-tight rounded-lg transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const sizeStyles = {
    sm: "h-8 px-3 text-xs gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
    lg: "h-11 px-5 text-base gap-2.5",
  };

  const variants = {
    primary:
      "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-sm border border-blue-500/30",
    secondary:
      "bg-slate-800 hover:bg-slate-700 active:bg-slate-800 text-slate-100 border border-slate-700/80 shadow-sm",
    outline:
      "bg-transparent hover:bg-slate-800/80 active:bg-slate-800 text-slate-300 hover:text-white border border-slate-700",
    ghost:
      "bg-transparent hover:bg-slate-800/70 active:bg-slate-800 text-slate-400 hover:text-white",
    danger:
      "bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white shadow-sm",
    glass:
      "bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 shadow-sm",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyle} ${sizeStyles[size] || sizeStyles.md} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin text-current" />
      ) : (
        iconBefore
      )}
      {children}
      {!loading && iconAfter}
    </button>
  );
};

export default Button;
