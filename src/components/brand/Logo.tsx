import { MARK_P, MARK_T1, MARK_T2, MARK_VIEWBOX } from "@/lib/mark";

type MarkProps = {
  className?: string;
  title?: string;
  /** Colour the P bowl with the accent (the default brand lockup). */
  accent?: boolean;
};

export function TTPMark({ className, title, accent = true }: MarkProps) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="currentColor"
    >
      <path d={MARK_T1} />
      <path d={MARK_T2} />
      <path d={MARK_P} fill={accent ? "var(--color-accent)" : "currentColor"} />
    </svg>
  );
}

/** Horizontal lockup: mark + wordmark set in the display face. */
export function TTPLogo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <TTPMark className="h-7 w-7 shrink-0" />
      <span className="font-display text-[1.05rem] font-semibold tracking-[0.02em] [font-stretch:115%]">
        TTP
      </span>
    </span>
  );
}
