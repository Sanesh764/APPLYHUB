import React, { forwardRef } from "react";

const Input = forwardRef(
  (
    {
      label,
      type = "text",
      error,
      placeholder,
      className = "",
      id,
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-semibold text-[#292524] tracking-tight"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          type={type}
          ref={ref}
          placeholder={placeholder}
          className={`w-full rounded-xl bg-white border ${
            error
              ? "border-[#E11D48] focus:border-[#BE123C] focus:ring-2 focus:ring-[#BE123C]/15"
              : "border-[#DECFC0] focus:border-[#1C1917] focus:ring-2 focus:ring-[#1C1917]/10"
          } py-2.5 px-3.5 text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none transition-all duration-150 shadow-2xs`}
          {...props}
        />
        {error && (
          <span className="text-xs text-[#BE123C] font-medium mt-0.5">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
