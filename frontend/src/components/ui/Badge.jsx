import React from "react";

const Badge = ({
  children,
  variant = "default", // default, success, warning, danger, info, blue, brand
  size = "md", // sm, md
  className = "",
}) => {
  const baseStyle =
    "inline-flex items-center font-semibold rounded-lg border tracking-tight select-none";

  const sizeStyles = {
    sm: "text-[11px] px-2 py-0.5 leading-4 gap-1",
    md: "text-xs px-2.5 py-0.5 leading-4 gap-1.5",
  };

  const variants = {
    default: "bg-[#FAF0DE] text-[#57534E] border-[#EADBCA]",
    blue: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    info: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
    success: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    danger: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
    brand: "bg-[#FFF4DE] text-[#78350F] border-[#E5D2B8]",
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
