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
    "inline-flex items-center justify-center font-semibold tracking-tight rounded-xl transition-all duration-200 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4DE] disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const sizeStyles = {
    sm: "h-8 px-3 text-xs gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
    lg: "h-11 px-5 text-base gap-2.5",
  };

  const variants = {
    primary:
      "bg-[#1C1917] hover:bg-[#2C2724] active:bg-[#12100E] text-[#FFF8ED] shadow-sm hover:shadow border border-[#2C2724]",
    secondary:
      "bg-white hover:bg-[#FAF3E5] active:bg-[#F3E6D0] text-[#1C1917] border border-[#DECFC0] hover:border-[#C4B29E] shadow-xs",
    outline:
      "bg-transparent hover:bg-[#F6EBD7] active:bg-[#EFE0C7] text-[#292524] hover:text-[#1C1917] border border-[#DACBB4] hover:border-[#C5B39A]",
    ghost:
      "bg-transparent hover:bg-[#F5EAD4] active:bg-[#EDDEC4] text-[#57534E] hover:text-[#1C1917]",
    danger:
      "bg-[#BE123C] hover:bg-[#9F1239] active:bg-[#881337] text-white shadow-xs",
    glass:
      "bg-white/90 hover:bg-white text-[#1C1917] border border-[#DECFC0] hover:border-[#C4B29E] shadow-xs backdrop-blur-xs",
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
