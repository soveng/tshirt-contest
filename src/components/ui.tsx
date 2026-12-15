import type { ReactNode } from "react";

/** A link that opens in a new tab, marked with an arrow unless it sits inside running text. */
export function ExternalLink({ href, className = "", arrow = true, children }: {
  href: string;
  className?: string;
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      {arrow && <span aria-hidden className="ml-[0.4em]">↗</span>}
    </a>
  );
}

/** Small dim mono text for counts, scores and states. */
export function Meta({ className = "", children }: { className?: string; children: ReactNode }) {
  return <span className={`label block text-dim ${className}`}>{children}</span>;
}

/** The solid red block button from soveng.com (.apply-button). */
export const BUTTON =
  "label inline-flex cursor-pointer justify-center bg-red px-6 py-[22px] text-ink shadow-[0_0_60px_rgba(237,50,56,0.18)] transition-colors hover:bg-bone focus-visible:outline-bone disabled:cursor-wait disabled:opacity-60";

/** Mono label buttons for picking one option, such as sort order or a filter. */
export function Toggle<T extends string>({ options, value, onChange }: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="label cursor-pointer py-1 text-dim underline-offset-6 hover:text-bone aria-pressed:text-bone aria-pressed:underline"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
