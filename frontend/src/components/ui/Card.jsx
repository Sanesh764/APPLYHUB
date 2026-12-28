import React from "react";

const Card = ({ children, className = "", hoverEffect = false, onClick, ...props }) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-[#EADBCA] bg-white p-5 md:p-6 text-[#1C1917] shadow-[0_2px_8px_-2px_rgba(28,25,23,0.04),0_1px_3px_rgba(28,25,23,0.02)] transition-all duration-200 ${
        hoverEffect
          ? "hover:border-[#D0BEA7] hover:shadow-[0_8px_24px_-4px_rgba(28,25,23,0.07),0_2px_6px_rgba(28,25,23,0.03)] hover:-translate-y-0.5 cursor-pointer"
          : ""
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
