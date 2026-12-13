import type { ButtonHTMLAttributes } from "react";

const base =
  "inline-flex items-center justify-center rounded-[4px] px-3.5 py-2 text-sm font-medium transition-colors active:translate-y-px disabled:opacity-50";

const variants = {
  primary: "bg-accent text-white hover:bg-accent-hover",
  secondary: "border border-line bg-paper text-ink hover:bg-canvas",
  danger: "border border-line bg-paper text-late hover:bg-canvas",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
}) {
  return (
    <button
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export const fieldClass =
  "w-full rounded-[4px] border border-line bg-paper px-3 py-2 text-sm transition-colors placeholder:text-muted/70 focus-visible:border-accent";
