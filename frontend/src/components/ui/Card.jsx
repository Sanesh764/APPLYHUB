 import React from "react";

const Card = ({ children, className = "", hoverEffect = false, onClick, ...props }) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 md:p-6 text-slate-100 shadow-sm transition-colors duration-150 ${
        hoverEffect
          ? "hover:border-slate-700 hover:bg-slate-900/90 cursor-pointer"
          : ""
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
