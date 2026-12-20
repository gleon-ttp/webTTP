import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "ghost";

const base =
  "group relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-full pl-6 pr-5 text-[0.95rem] font-semibold transition-[color,border-color,transform] duration-500 ease-[var(--ease-out-expo)] active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-bg hover:text-white",
  ghost: "border border-line-2 text-ink hover:border-ink-2",
};

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Inner({ children, variant }: { children: ReactNode; variant: Variant }) {
  return (
    <>
      {variant === "primary" && (
        <span
          aria-hidden
          className="absolute inset-0 -z-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0"
        />
      )}
      <span className="relative">{children}</span>
      <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden">
        <Arrow className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-5" />
        <Arrow className="absolute h-4 w-4 -translate-x-5 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0" />
      </span>
    </>
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link className={`${base} ${variants[variant]} ${className ?? ""}`} {...props}>
      <Inner variant={variant}>{children}</Inner>
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button
      className={`${base} ${variants[variant]} disabled:cursor-not-allowed disabled:opacity-60 ${className ?? ""}`}
      {...props}
    >
      <Inner variant={variant}>{children}</Inner>
    </button>
  );
}
