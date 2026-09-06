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
            className="text-xs font-medium text-slate-300 tracking-tight"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          type={type}
          ref={ref}
          placeholder={placeholder}
          className={`w-full rounded-lg bg-slate-950 border ${
            error
              ? "border-rose-500/80 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              : "border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          } py-2.5 px-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors`}
          {...props}
        />
        {error && (
          <span className="text-xs text-rose-400 font-medium mt-0.5">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
